$ErrorActionPreference = "Stop"

$Project = Join-Path (Get-Location) "Nexora"
$Backend = Join-Path $Project "backend"

if (Test-Path $Project) {
    Write-Host "Nexora folder already exists. Choose another location or rename it first." -ForegroundColor Yellow
    exit 1
}

New-Item -ItemType Directory -Force -Path `
    "$Backend\app\api", "$Backend\app\core", "$Backend\app\db", `
    "$Backend\app\models", "$Backend\app\schemas", "$Backend\app\services" | Out-Null

@'
fastapi>=0.115,<1.0
uvicorn[standard]>=0.30,<1.0
sqlalchemy>=2.0,<3.0
psycopg[binary]>=3.2,<4.0
pydantic-settings>=2.5,<3.0
python-jose[cryptography]>=3.3,<4.0
passlib[bcrypt]>=1.7,<2.0
bcrypt>=4.0,<5.0
email-validator>=2.2,<3.0
'@ | Set-Content "$Backend\requirements.txt" -Encoding UTF8

@'
APP_NAME=Nexora API
ENVIRONMENT=development
API_V1_PREFIX=/api/v1
DATABASE_URL=postgresql+psycopg://postgres:YOUR_PASSWORD@localhost:5432/nexora
SECRET_KEY=CHANGE_THIS_TO_A_LONG_RANDOM_SECRET
ACCESS_TOKEN_EXPIRE_MINUTES=60
'@ | Set-Content "$Backend\.env.example" -Encoding UTF8

@'
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    app_name: str = "Nexora API"
    environment: str = "development"
    api_v1_prefix: str = "/api/v1"
    database_url: str
    secret_key: str
    access_token_expire_minutes: int = 60
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

settings = Settings()
'@ | Set-Content "$Backend\app\core\config.py" -Encoding UTF8

@'
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker
from app.core.config import settings

engine = create_engine(settings.database_url, pool_pre_ping=True)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)

class Base(DeclarativeBase):
    pass

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
'@ | Set-Content "$Backend\app\db\session.py" -Encoding UTF8

@'
from datetime import datetime, timezone
from sqlalchemy import String, DateTime, ForeignKey, Boolean, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.session import Base

class User(Base):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(120))
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    hashed_password: Mapped[str] = mapped_column(String(255))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    tasks = relationship("Task", back_populates="owner", cascade="all, delete-orphan")

class Task(Base):
    __tablename__ = "tasks"
    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    title: Mapped[str] = mapped_column(String(200))
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    due_date: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    priority: Mapped[str] = mapped_column(String(10), default="Medium")
    status: Mapped[str] = mapped_column(String(20), default="Pending")
    owner_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    owner = relationship("User", back_populates="tasks")
'@ | Set-Content "$Backend\app\models\models.py" -Encoding UTF8

@'
from pydantic import BaseModel, ConfigDict, EmailStr, Field
from datetime import datetime
from typing import Literal

class UserCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)

class UserOut(BaseModel):
    id: int
    name: str
    email: EmailStr
    model_config = ConfigDict(from_attributes=True)

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

class TaskCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: str | None = None
    due_date: datetime | None = None
    priority: Literal["High", "Medium", "Low"] = "Medium"

class TaskUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = None
    due_date: datetime | None = None
    priority: Literal["High", "Medium", "Low"] | None = None
    status: Literal["Pending", "In Progress", "Completed"] | None = None

class TaskOut(BaseModel):
    id: int
    title: str
    description: str | None
    due_date: datetime | None
    priority: str
    status: str
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)
'@ | Set-Content "$Backend\app\schemas\schemas.py" -Encoding UTF8

@'
from datetime import datetime, timedelta, timezone
from jose import jwt, JWTError
from passlib.context import CryptContext
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from app.core.config import settings
from app.db.session import get_db
from app.models.models import User

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(password: str, hashed: str) -> bool:
    return pwd_context.verify(password, hashed)

def create_access_token(user_id: int) -> str:
    expires = datetime.now(timezone.utc) + timedelta(minutes=settings.access_token_expire_minutes)
    return jwt.encode({"sub": str(user_id), "exp": expires}, settings.secret_key, algorithm="HS256")

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> User:
    error = HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired token", headers={"WWW-Authenticate": "Bearer"})
    try:
        payload = jwt.decode(token, settings.secret_key, algorithms=["HS256"])
        user_id = int(payload.get("sub", ""))
    except (JWTError, ValueError, TypeError):
        raise error
    user = db.get(User, user_id)
    if not user or not user.is_active:
        raise error
    return user
'@ | Set-Content "$Backend\app\core\security.py" -Encoding UTF8

@'
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.models import User
from app.schemas.schemas import UserCreate, UserOut, Token
from app.core.security import hash_password, verify_password, create_access_token, get_current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def register(data: UserCreate, db: Session = Depends(get_db)):
    email = data.email.lower()
    if db.scalar(select(User).where(User.email == email)):
        raise HTTPException(status_code=409, detail="Email is already registered")
    user = User(name=data.name, email=email, hashed_password=hash_password(data.password))
    db.add(user)
    db.commit()
    db.refresh(user)
    return user

@router.post("/login", response_model=Token)
def login(form: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == form.username.lower()))
    if not user or not verify_password(form.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    return Token(access_token=create_access_token(user.id))

@router.get("/me", response_model=UserOut)
def me(user: User = Depends(get_current_user)):
    return user
'@ | Set-Content "$Backend\app\api\auth.py" -Encoding UTF8

@'
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.models import Task, User
from app.schemas.schemas import TaskCreate, TaskUpdate, TaskOut
from app.core.security import get_current_user

router = APIRouter(prefix="/tasks", tags=["Tasks"])

@router.post("", response_model=TaskOut, status_code=status.HTTP_201_CREATED)
def create_task(data: TaskCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    task = Task(**data.model_dump(), owner_id=user.id)
    db.add(task)
    db.commit()
    db.refresh(task)
    return task

@router.get("", response_model=list[TaskOut])
def list_tasks(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return list(db.scalars(select(Task).where(Task.owner_id == user.id).order_by(Task.created_at.desc())))

@router.patch("/{task_id}", response_model=TaskOut)
def update_task(task_id: int, data: TaskUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    task = db.scalar(select(Task).where(Task.id == task_id, Task.owner_id == user.id))
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(task, key, value)
    db.commit()
    db.refresh(task)
    return task

@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(task_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    task = db.scalar(select(Task).where(Task.id == task_id, Task.owner_id == user.id))
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    db.delete(task)
    db.commit()
'@ | Set-Content "$Backend\app\api\tasks.py" -Encoding UTF8

@'
from fastapi import FastAPI
from app.core.config import settings
from app.db.session import Base, engine
from app.models import models
from app.api.auth import router as auth_router
from app.api.tasks import router as tasks_router

Base.metadata.create_all(bind=engine)

app = FastAPI(title=settings.app_name, version="0.1.0")
app.include_router(auth_router, prefix=settings.api_v1_prefix)
app.include_router(tasks_router, prefix=settings.api_v1_prefix)

@app.get("/health", tags=["Health"])
def health():
    return {"status": "healthy", "service": "Nexora API"}
'@ | Set-Content "$Backend\app\main.py" -Encoding UTF8

@'
'@ | Set-Content "$Backend\app\__init__.py" -Encoding UTF8
@'
'@ | Set-Content "$Backend\app\api\__init__.py" -Encoding UTF8
@'
'@ | Set-Content "$Backend\app\core\__init__.py" -Encoding UTF8
@'
'@ | Set-Content "$Backend\app\db\__init__.py" -Encoding UTF8
@'
'@ | Set-Content "$Backend\app\models\__init__.py" -Encoding UTF8
@'
'@ | Set-Content "$Backend\app\schemas\__init__.py" -Encoding UTF8

@'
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
'@ | Set-Content "$Backend\README.md" -Encoding UTF8

Push-Location $Backend
try {
    python -m venv .venv
    & .\.venv\Scripts\python.exe -m pip install --upgrade pip
    & .\.venv\Scripts\python.exe -m pip install -r requirements.txt
} finally {
    Pop-Location
}

Write-Host ""
Write-Host "Nexora backend scaffold created at: $Backend" -ForegroundColor Green
Write-Host "Next: copy backend\.env.example to backend\.env, configure PostgreSQL credentials, then start the API."
