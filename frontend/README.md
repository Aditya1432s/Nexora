# Nexora frontend

React + Vite + Tailwind client for the existing Nexora FastAPI backend.

## Run (Windows PowerShell)

```powershell
cd path\to\Nexora\frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Open http://localhost:5173. Start the backend first:

```powershell
cd path\to\Nexora\backend
uvicorn app.main:app --reload
```

(Adjust the module path if your FastAPI app lives elsewhere.)

## Production build check

```powershell
npm run build
```

## CORS

The browser calls the API directly at `VITE_API_BASE_URL`. If you see a CORS error in the console,
either allow `http://localhost:5173` in the backend's CORS settings, or set `VITE_DEV_PROXY=true`
in `.env` and restart `npm run dev` to route requests through Vite instead.
