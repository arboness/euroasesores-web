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


def test_phone_is_optional(client: TestClient) -> None:
    response = client.post("/api/contacts", json={**VALID_CONTACT, "phone": None})
    assert response.status_code == 201


@pytest.mark.parametrize(
    ("field", "value"),
    [
        ("name", "   "),
        ("email", "not-an-email"),
        ("phone", "abc"),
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
