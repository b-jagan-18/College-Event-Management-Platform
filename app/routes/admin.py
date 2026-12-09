from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth.roles import require_roles
from app.database.database import get_db
from app.models.roles import UserRole
from app.models.user import User

from app.schemas.admin import (
    AdminStatistics,
    AdminUserResponse,
    UserRoleUpdate
)

from app.services import admin_service

router = APIRouter(
    prefix="/admin",
    tags=["Admin"]
)


@router.get(
    "/users",
    response_model=list[AdminUserResponse]
)
def get_all_users(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(UserRole.ADMIN)
    )
):
    return admin_service.get_all_users(db)


@router.patch(
    "/users/{user_id}/role",
    response_model=AdminUserResponse
)
def update_user_role(
    user_id: int,
    role_update: UserRoleUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(UserRole.ADMIN)
    )
):
    return admin_service.update_user_role(
        db=db,
        user_id=user_id,
        role=role_update.role,
        current_user=current_user
    )


@router.get(
    "/statistics",
    response_model=AdminStatistics
)
def get_statistics(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(UserRole.ADMIN)
    )
):
    return admin_service.get_admin_statistics(db)