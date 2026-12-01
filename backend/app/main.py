
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.db.session import Base, engine
from app.models import models
from app.api.auth import router as auth_router
from app.api.tasks import router as tasks_router


Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.app_name,
    version="0.1.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.frontend_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

# API routes
app.include_router(
    auth_router,
    prefix=settings.api_v1_prefix
)

app.include_router(
    tasks_router,
    prefix=settings.api_v1_prefix
)


@app.get("/health", tags=["Health"])
def health():
    return {
        "status": "healthy",
        "service": "Nexora API"
    }
