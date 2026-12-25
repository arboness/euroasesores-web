import sqlite3
from contextlib import closing
from datetime import UTC, datetime
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from backend.main import create_app

FIXED_TIME = datetime(2026, 1, 1, 12, 0, tzinfo=UTC)
VALID_CONTACT: dict[str, object] = {
    "name": "Ana Pérez",
    "email": "ana@example.com",
    "phone": "+34 600 000 000",
    "message": "Necesito asesoramiento fiscal.",
    "privacy_accepted": True,
}


@pytest.fixture
def database_path(tmp_path: Path) -> Path:
    return tmp_path / "contacts.db"


@pytest.fixture
def client(database_path: Path) -> TestClient:
    return TestClient(create_app(database_path, clock=lambda: FIXED_TIME))


def read_contacts(database_path: Path) -> list[tuple[object, ...]]:
    with closing(sqlite3.connect(database_path)) as connection:
        return connection.execute("SELECT * FROM contacts").fetchall()


def test_health(client: TestClient) -> None:
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_valid_contact_is_stored(client: TestClient, database_path: Path) -> None:
    response = client.post("/api/contacts", json=VALID_CONTACT)
    assert response.status_code == 201
    assert response.json() == {"id": 1}
    assert read_contacts(database_path) == [
        (
            1,
            "Ana Pérez",
            "ana@example.com",
            "+34 600 000 000",
            "Necesito asesoramiento fiscal.",
            "2026-01-01T12:00:00+00:00",
        )
    ]


@pytest.mark.parametrize("field", ["name", "email", "message", "privacy_accepted"])
def test_missing_required_field_is_rejected(
    client: TestClient, database_path: Path, field: str
) -> None:
    contact = {key: value for key, value in VALID_CONTACT.items() if key != field}
    response = client.post("/api/contacts", json=contact)
    assert response.status_code == 422
    assert read_contacts(database_path) == []


@pytest.mark.parametrize(("field", "length"), [("name", 100), ("message", 2000)])
def test_text_at_maximum_length_is_accepted(
    client: TestClient, field: str, length: int
) -> None:
    response = client.post("/api/contacts", json={**VALID_CONTACT, field: "x" * length})
    assert response.status_code == 201


@pytest.mark.parametrize("phone", [{}, {"phone": None}], ids=["missing", "null"])
def test_phone_is_optional(
    client: TestClient, database_path: Path, phone: dict[str, object]
) -> None:
    contact = {key: value for key, value in VALID_CONTACT.items() if key != "phone"}
    response = client.post("/api/contacts", json={**contact, **phone})
    assert response.status_code == 201
    assert [row[3] for row in read_contacts(database_path)] == [None]


@pytest.mark.parametrize("length", [9, 20])
def test_phone_at_length_limits_is_accepted(client: TestClient, length: int) -> None:
    response = client.post("/api/contacts", json={**VALID_CONTACT, "phone": "6" * length})
    assert response.status_code == 201


def test_database_path_is_read_from_environment(
    database_path: Path, tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    # Keeps the default relative path away from the real database.
    monkeypatch.chdir(tmp_path)
    monkeypatch.setenv("DATABASE_PATH", str(database_path))
    response = TestClient(create_app()).post("/api/contacts", json=VALID_CONTACT)
    assert response.status_code == 201
    assert len(read_contacts(database_path)) == 1


@pytest.mark.parametrize(
    ("field", "value"),
    [
        ("name", "   "),
        ("name", "x" * 101),
        ("email", "not-an-email"),
        ("phone", "abc"),
        ("phone", "6" * 8),
        ("phone", "6" * 21),
        ("message", ""),
        ("message", "x" * 2001),
        ("privacy_accepted", False),
        ("privacy_accepted", "true"),
        ("unknown", "value"),
    ],
)
def test_invalid_contact_is_rejected(
    client: TestClient, database_path: Path, field: str, value: object
) -> None:
    response = client.post("/api/contacts", json={**VALID_CONTACT, field: value})
    assert response.status_code == 422
    assert read_contacts(database_path) == []
