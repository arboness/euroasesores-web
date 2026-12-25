import sqlite3
from contextlib import closing
from datetime import datetime
from pathlib import Path

from backend.schemas import ContactRequest

CREATE_TABLE = """
CREATE TABLE IF NOT EXISTS contacts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    message TEXT NOT NULL,
    privacy_accepted_at TEXT NOT NULL
) STRICT
"""

INSERT_CONTACT = """
INSERT INTO contacts (name, email, phone, message, privacy_accepted_at)
VALUES (?, ?, ?, ?, ?)
RETURNING id
"""


class ContactRepository:
    def __init__(self, database_path: Path) -> None:
        self._database_path = database_path
        database_path.parent.mkdir(parents=True, exist_ok=True)
        with closing(sqlite3.connect(database_path)) as connection, connection:
            connection.execute(CREATE_TABLE)

    def save(self, contact: ContactRequest, accepted_at: datetime) -> int:
        with closing(sqlite3.connect(self._database_path)) as connection, connection:
            row: tuple[int] = connection.execute(
                INSERT_CONTACT,
                (
                    contact.name,
                    contact.email,
                    contact.phone,
                    contact.message,
                    accepted_at.isoformat(),
                ),
            ).fetchone()
            return row[0]
