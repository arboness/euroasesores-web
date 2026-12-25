# Euro Asesores

- `backend/`: API en FastAPI. Guarda las consultas en SQLite (`DATABASE_PATH`, por defecto `data/contacts.db`).
- `tests/`: tests del backend.
- `frontend/tests/`: tests del frontend.
- `frontend/`: web en Next.js. Se conecta a la API mediante `BACKEND_URL` (véase `frontend/.env.example`).

## Backend (desde la raíz)

```
uv sync --locked
uv run uvicorn backend.main:create_app --factory --reload
uv run pytest
uv run mypy
```

## Frontend (desde `frontend/`)

```
npm ci
npm run dev
npm test
npm run typecheck
npm run build
```
