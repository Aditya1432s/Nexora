# Nexora

**AI-powered task management and automation platform**

Nexora is a full-stack task management application designed to help users organize their work, track progress, and manage tasks from a centralized dashboard.

- **Live application:** https://nexora-sigma-plum.vercel.app/
- **Backend API:** https://nexora-backend-ogwy.onrender.com
- **API documentation:** https://nexora-backend-ogwy.onrender.com/docs
- **Source code:** https://github.com/Aditya1432s/Nexora

## Features

- User registration and login with JWT-based authentication
- Create, view, update, and delete personal tasks
- Task priorities: High, Medium, and Low
- Task statuses: Pending, In Progress, and Completed
- User-specific task access and data isolation
- Dashboard for viewing task information and progress
- Profile and task-management interfaces
- Backend health and database-readiness endpoints
- API rate limiting for authentication endpoints
- Error monitoring integration with Sentry
- Automated backend and frontend checks through GitHub Actions

> **Project scope:** The current release focuses on secure task management and the deployed application foundation. Do not assume that third-party AI model integrations or autonomous workflow automation are available unless they are explicitly configured in the running version.

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Backend | Python, FastAPI |
| Database | PostgreSQL (Neon) |
| ORM | SQLAlchemy |
| Authentication | JWT with PyJWT |
| Rate limiting | SlowAPI, Redis-compatible storage |
| Monitoring | Sentry |
| Testing | Pytest, Vitest |
| CI | GitHub Actions |
| Frontend hosting | Vercel |
| Backend hosting | Render |

## Architecture

```text
Browser
  |
  v
React + Vite frontend (Vercel)
  |
  | HTTPS / JSON API
  v
FastAPI backend (Render)
  |
  +---- JWT authentication
  |
  +---- SQLAlchemy
  |       |
  |       v
  |    PostgreSQL (Neon)
  |
  +---- Authentication rate limiting
  |       |
  |       v
  |      Redis
  |
  +---- Sentry error monitoring
```

## Run Locally

### Prerequisites

- Python 3.12 or a compatible supported Python version
- Node.js 22 or a compatible supported Node.js version
- npm
- PostgreSQL database

### 1. Clone the repository

```bash
git clone https://github.com/Aditya1432s/Nexora.git
cd Nexora
```

### 2. Configure the backend

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment:

**Windows PowerShell**
```powershell
.\.venv\Scripts\Activate.ps1
```

**macOS / Linux**
```bash
source .venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `backend/.env` file using the variable names below. Use your own local database URL and a strong, randomly generated secret. Never commit `.env` or publish real credentials.

```env
DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/DATABASE
SECRET_KEY=REPLACE_WITH_A_LONG_RANDOM_SECRET
ENVIRONMENT=development
ACCESS_TOKEN_EXPIRE_MINUTES=30
REDIS_URL=redis://localhost:6379
SENTRY_DSN=
```

Start the API from the `backend` directory:

```bash
uvicorn app.main:app --reload
```

The API should be available at `http://127.0.0.1:8000`.

Interactive API documentation: `http://127.0.0.1:8000/docs`

### 3. Configure the frontend

Open a second terminal:

```bash
cd frontend
npm install
```

Create `frontend/.env`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
VITE_SENTRY_DSN=
```

Start the development server:

```bash
npm run dev
```

Vite will print the local frontend URL in the terminal.

## Testing

### Backend

From the `backend` directory, with the virtual environment activated:

```bash
python -m pytest -v
```

### Frontend

From the `frontend` directory:

```bash
npm run test:run
npm run build
```

The repository's GitHub Actions workflow also runs backend checks and frontend tests/build on pushes and pull requests.

## API and Health Endpoints

The backend exposes interactive API documentation at `/docs`.

Health endpoints:

- `GET /health` — service health response
- `GET /health/live` — liveness check
- `GET /health/ready` — readiness check, including database connectivity

Authentication and task routes are grouped under `/api/v1`.

## Deployment

The current deployment uses:

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** Neon PostgreSQL

Production environment variables are configured in the hosting providers. Keep secrets in provider environment settings; do not place production credentials in source control.

## Security Notes

- Password-based authentication uses JWT access tokens.
- API routes enforce user-specific task access.
- Authentication endpoints have rate limits.
- Security response headers are configured on the frontend and backend.
- Sentry is configured for application error monitoring.
- Dependency checks have been run with `pip-audit` and `npm audit`.

This project has not been presented as having undergone a formal third-party security audit.

## Future Improvements

- Complete and integrate AI-assisted task planning
- Add configurable workflow automations and integrations
- Improve task reminders and scheduling
- Add richer analytics and reporting
- Expand end-to-end and load testing

## Author

**Aditya Chauhan**

GitHub: [Aditya1432s](https://github.com/Aditya1432s)

---

If you find a bug or have a suggestion, feel free to open an issue in the repository.
