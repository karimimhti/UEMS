# app/api/deps.py

from typing import Annotated

from app.core.security import decode_access_token
from app.db.session import get_db
from app.enums.user_role import UserRole
from app.models.user import User
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")


def get_current_user(
    token: Annotated[str, Depends(oauth2_scheme)],
    db: Annotated[Session, Depends(get_db)],
) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )

    user_id = decode_access_token(token)
    if user_id is None:
        raise credentials_exception

    user = db.get(User, int(user_id))
    if user is None:
        raise credentials_exception

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is inactive",
        )

    return user


def require_role(*allowed_roles: UserRole):
    def role_checker(
        current_user: Annotated[User, Depends(get_current_user)],
    ) -> User:
        if current_user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="شما دسترسی لازم را برای انجام این عملیات را ندارید.",
            )
        return current_user

    return role_checker


require_student = require_role(UserRole.STUDENT)
require_organizer = require_role(UserRole.ORGANIZER)
require_admin = require_role(UserRole.ADMIN)
require_organizer_or_admin = require_role(UserRole.ORGANIZER, UserRole.ADMIN)


CurrentUser = Annotated[User, Depends(get_current_user)]
CurrentStudent = Annotated[User, Depends(require_student)]
CurrentOrganizer = Annotated[User, Depends(require_organizer)]
CurrentAdmin = Annotated[User, Depends(require_admin)]
CurrentOrganizerOrAdmin = Annotated[User, Depends(require_organizer_or_admin)]
