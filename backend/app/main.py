
import logging
from time import perf_counter

import sentry_sdk
from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded

from app.core.config import settings
from app.core.logging_config import configure_logging
from app.core.rate_limit import limiter
from app.db.session import Base, engine
from app.models import models
from app.api.auth import router as auth_router
from app.api.tasks import router as tasks_router


# Configure application logging
configure_logging(settings.environment)
logger = logging.getLogger("nexora")


# Initialize Sentry error monitoring
if settings.sentry_dsn:
    sentry_sdk.init(
        dsn=settings.sentry_dsn,
        environment=settings.environment,
        send_default_pii=False,
    )


Base.metadata.create_all(bind=engine)


# Initialize FastAPI application
app = FastAPI(
    title=settings.app_name,
    version="0.1.0"
)


# Rate limiting configuration
app.state.limiter = limiter
app.add_exception_handler(
    RateLimitExceeded,
    _rate_limit_exceeded_handler
)


# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.frontend_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)


# Request logging middleware
@app.middleware("http")
async def log_requests(request: Request, call_next):
    start_time = perf_counter()

    try:
        response = await call_next(request)

    except Exception as exc:
        duration_ms = round((perf_counter() - start_time) * 1000, 2)

        logger.exception(
            "Request failed",
            extra={
                "event": "request_failed",
                "http_method": request.method,
                "http_path": request.url.path,
                "duration_ms": duration_ms,
                "error_type": type(exc).__name__,
            },
        )
        raise

    duration_ms = round((perf_counter() - start_time) * 1000, 2)

    logger.info(
        "Request completed",
        extra={
            "event": "request_completed",
            "http_method": request.method,
            "http_path": request.url.path,
            "status_code": response.status_code,
            "duration_ms": duration_ms,
        },
    )

    return response


# Security Headers Middleware
@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)

    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = (
        "strict-origin-when-cross-origin"
    )
    response.headers["Permissions-Policy"] = (
        "camera=(), microphone=(), geolocation=()"
    )

    return response


# API routes
app.include_router(
    auth_router,
    prefix=settings.api_v1_prefix
)

app.include_router(
    tasks_router,
    prefix=settings.api_v1_prefix
)


# Health and Readiness Checks
@app.get("/health", tags=["Health"])
@app.get("/health/live", tags=["Health"])
def health_live():
    return {
        "status": "alive",
        "service": "Nexora API"
    }


@app.get("/health/ready", tags=["Health"])
def health_ready(response: Response):
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "status": "ready",
            "service": "Nexora API",
            "database": "connected"
        }

    except SQLAlchemyError as exc:
        response.status_code = 503

        logger.error(
            "Database readiness check failed",
            extra={
                "event": "database_readiness_failed",
                "error_type": type(exc).__name__,
            },
        )

        return {
            "status": "unavailable",
            "service": "Nexora API",
            "database": "disconnected"
        }
