# Nexora Backend

FastAPI starter backend with PostgreSQL, JWT authentication, and user-owned task CRUD.

## Setup
1. Install PostgreSQL and create a database named `nexora`.
2. Copy `.env.example` to `.env`.
3. Set `DATABASE_URL` with your PostgreSQL username/password.
4. Replace `SECRET_KEY` with a long random secret.
5. In PowerShell:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Open http://127.0.0.1:8000/docs and http://127.0.0.1:8000/health.

## Notes
- Register at `POST /api/v1/auth/register`.
- Login at `POST /api/v1/auth/login` using form fields `username` (email) and `password`.
- Use the returned bearer token for `/api/v1/auth/me` and `/api/v1/tasks`.
- Task queries are scoped to the authenticated user.
- This is a development starter, not production-hardened. Before deployment, add Alembic migrations, tests, rate limiting, CORS allowlists, refresh-token strategy, secret management, logging, and deployment configuration.
