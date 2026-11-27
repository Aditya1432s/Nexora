from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator
from datetime import datetime
from typing import Literal


# -------------------------
# User Schemas
# -------------------------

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


# -------------------------
# Task Creation Schema
# -------------------------

class TaskCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: str | None = None
    due_date: datetime | None = None
    priority: Literal["High", "Medium", "Low"] = "Medium"
    status: Literal["Pending", "In Progress", "Completed"] = "Pending"

    @field_validator("title")
    @classmethod
    def validate_title(cls, value: str) -> str:
        value = value.strip()

        if not value:
            raise ValueError("Task title cannot contain only whitespace")

        return value


# -------------------------
# Task Update Schema
# -------------------------

class TaskUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    due_date: datetime | None = None
    priority: Literal["High", "Medium", "Low"] | None = None
    status: Literal["Pending", "In Progress", "Completed"] | None = None

    @field_validator("title", mode="before")
    @classmethod
    def validate_title(cls, value):
        if value is None:
            raise ValueError("Task title cannot be null")

        if isinstance(value, str):
            value = value.strip()

            if not value:
                raise ValueError("Task title cannot contain only whitespace")

        return value

    @field_validator("priority", mode="before")
    @classmethod
    def validate_priority(cls, value):
        if value is None:
            raise ValueError("Priority cannot be null")
        return value

    @field_validator("status", mode="before")
    @classmethod
    def validate_status(cls, value):
        if value is None:
            raise ValueError("Status cannot be null")
        return value

# -------------------------
# Task Response Schema
# -------------------------

class TaskOut(BaseModel):
    id: int
    title: str
    description: str | None
    due_date: datetime | None
    priority: str
    status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
