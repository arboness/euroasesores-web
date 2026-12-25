import os
from collections.abc import Callable
from datetime import UTC, datetime
from pathlib import Path

from fastapi import FastAPI, status

from backend.repository import ContactRepository
from backend.schemas import ContactRequest, ContactResponse, HealthResponse


def utc_now() -> datetime:
    return datetime.now(UTC)


def create_app(
    database_path: Path | None = None, clock: Callable[[], datetime] = utc_now
) -> FastAPI:
    repository = ContactRepository(
        database_path or Path(os.environ.get("DATABASE_PATH", "data/contacts.db"))
    )
    app = FastAPI(title="Euro Asesores API")

    @app.get("/api/health")
    def get_health() -> HealthResponse:
        return HealthResponse()

    @app.post("/api/contacts", status_code=status.HTTP_201_CREATED)
    def create_contact(contact: ContactRequest) -> ContactResponse:
        return ContactResponse(id=repository.save(contact, clock()))

    return app
