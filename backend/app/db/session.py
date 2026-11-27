
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from app.core.config import settings


# -------------------------
# Database Engine
# -------------------------

engine = create_engine(
    settings.database_url,
    pool_pre_ping=True
)


# -------------------------
# Database Session
# -------------------------

SessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
    autocommit=False
)


# -------------------------
# Database Base
# -------------------------

class Base(DeclarativeBase):
    pass


# -------------------------
# Database Dependency
# -------------------------

def get_db():
    db = SessionLocal()

    try:
        yield db

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()

