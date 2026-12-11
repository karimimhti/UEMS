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


@router.get(
    "/users",
    response_model=UserList,
    summary="List all users",
    description=(
        "Return a paginated list of users, newest first. Admin access is required. "
        "Results can be filtered by role and by a free-text search over first name, "
        "last name, email, phone number, student number, and national code."
    ),
    responses={
        401: {
            "description": "Authentication credentials were not provided or are invalid."
        },
        403: {"description": "The current user does not have admin privileges."},
    },
)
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
    summary="Update a user's role",
    description=(
        "Change the role of the specified user. Only 'Student' and 'Organizer' are "
        "assignable. An admin cannot change their own role or the role of another admin. "
        "When a Student is promoted to Organizer, all of their existing event "
        "registrations are removed and any waitlisted users are promoted accordingly. "
        "Admin access is required."
    ),
    responses={
        400: {
            "description": (
                "Rule violation: trying to change your own role, targeting an admin, "
                "or assigning a role other than Student/Organizer."
            )
        },
        401: {
            "description": "Authentication credentials were not provided or are invalid."
        },
        403: {"description": "The current user does not have admin privileges."},
        404: {"description": "No user was found with the given ID."},
    },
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
    summary="Activate or deactivate a user",
    description=(
        "Set the active status of the specified user. Deactivated users cannot log in. "
        "An admin cannot change their own active status or that of another admin. "
        "Admin access is required."
    ),
    responses={
        400: {
            "description": (
                "Rule violation: trying to change your own status or targeting an admin."
            )
        },
        401: {
            "description": "Authentication credentials were not provided or are invalid."
        },
        403: {"description": "The current user does not have admin privileges."},
        404: {"description": "No user was found with the given ID."},
    },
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
    summary="Delete a registration",
    description=(
        "Delete the specified registration. If the deleted registration was confirmed, "
        "the next waitlisted user (if any) is automatically promoted to confirmed. "
        "Registrations for events that have already started cannot be deleted. "
        "Admin access is required. On success, no content is returned."
    ),
    responses={
        400: {"description": "The event has already started; deletion is not allowed."},
        401: {
            "description": "Authentication credentials were not provided or are invalid."
        },
        403: {"description": "The current user does not have admin privileges."},
        404: {
            "description": "No registration or associated event was found with the given ID."
        },
        204: {"description": "Registration deleted successfully."},
    },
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
