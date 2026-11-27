
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.models import Task, User
from app.schemas.schemas import TaskCreate, TaskUpdate, TaskOut
from app.core.security import get_current_user


router = APIRouter(prefix="/tasks", tags=["Tasks"])


# -------------------------
# Create Task
# -------------------------

@router.post(
    "",
    response_model=TaskOut,
    status_code=status.HTTP_201_CREATED
)
def create_task(
    data: TaskCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    try:
        task = Task(
            **data.model_dump(),
            owner_id=user.id
        )

        db.add(task)
        db.commit()
        db.refresh(task)

        return task

    except Exception:
        db.rollback()
        raise


# -------------------------
# List Tasks
# -------------------------

@router.get("", response_model=list[TaskOut])
def list_tasks(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    return list(
        db.scalars(
            select(Task)
            .where(Task.owner_id == user.id)
            .order_by(Task.created_at.desc())
        )
    )


# -------------------------
# Update Task
# -------------------------

@router.patch("/{task_id}", response_model=TaskOut)
def update_task(
    task_id: int,
    data: TaskUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    task = db.scalar(
        select(Task).where(
            Task.id == task_id,
            Task.owner_id == user.id
        )
    )

    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found"
        )

    try:
        update_data = data.model_dump(exclude_unset=True)

        for key, value in update_data.items():
            setattr(task, key, value)

        db.commit()
        db.refresh(task)

        return task

    except Exception:
        db.rollback()
        raise


# -------------------------
# Delete Task
# -------------------------

@router.delete(
    "/{task_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_task(
    task_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    task = db.scalar(
        select(Task).where(
            Task.id == task_id,
            Task.owner_id == user.id
        )
    )

    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found"
        )

    try:
        db.delete(task)
        db.commit()

    except Exception:
        db.rollback()
        raise

