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

## Despliegue en Render

`render.yaml` define los dos servicios: la web, pública, y la API, privada y con un disco para la base de datos.

1. Sube `render.yaml` a `main`.
2. En Render: New > Blueprint, y elige este repositorio.
3. Revisa el coste de los planes y pulsa «Deploy Blueprint».

No quites el disco de `euroasesores-api`: contiene las consultas recibidas.
