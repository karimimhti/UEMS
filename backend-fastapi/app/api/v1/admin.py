# app/api/v1/admin.py

from typing import Annotated

from app.api.deps import CurrentAdmin
from app.db.session import get_db
from app.enums.user_role import UserRole
from app.schemas.user import UserActiveUpdate, UserList, UserRead, UserRoleUpdate
from app.services import admin as admin_service
from fastapi import APIRouter, Depends, Query, Response, status
from sqlalchemy.orm import Session

router = APIRouter(
    prefix="/admin",
    tags=["admin"],
)


@router.get("/users", response_model=UserList)
def list_users(
    db: Annotated[Session, Depends(get_db)],
    current_user: CurrentAdmin,
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    role: UserRole | None = Query(default=None),
    search: str | None = Query(default=None, max_length=200),
) -> UserList:

    items, total = admin_service.list_users(
        db=db,
        skip=skip,
        limit=limit,
        role=role,
        search=search,
    )

    return UserList(
        items=items,
        total=total,
    )


@router.patch(
    "/users/{user_id}/role",
    response_model=UserRead,
)
def update_user_role(
    user_id: int,
    payload: UserRoleUpdate,
    db: Annotated[Session, Depends(get_db)],
    current_user: CurrentAdmin,
) -> UserRead:

    return admin_service.update_user_role(
        db=db,
        user_id=user_id,
        new_role=payload.role,
        current_admin=current_user,
    )


@router.patch(
    "/users/{user_id}/active",
    response_model=UserRead,
)
def update_user_active(
    user_id: int,
    payload: UserActiveUpdate,
    db: Annotated[Session, Depends(get_db)],
    current_user: CurrentAdmin,
) -> UserRead:

    return admin_service.update_user_active(
        db=db,
        user_id=user_id,
        is_active=payload.is_active,
        current_admin=current_user,
    )


@router.delete(
    "/registrations/delete/{registration_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_registration(
    registration_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: CurrentAdmin,
) -> Response:

    admin_service.delete_registration(
        db=db,
        registration_id=registration_id,
    )
