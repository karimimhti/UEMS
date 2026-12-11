# app/api/v1/auth.py

from typing import Annotated

from app.api.deps import CurrentUser
from app.db.session import get_db
from app.schemas import Token, UserCreate, UserCreatedResponse, UserMe
from app.services import auth
from fastapi import APIRouter, Depends, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post(
    "/register",
    response_model=UserCreatedResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register a new user",
    description=(
        "Create a new user account with the default role 'Student'. "
        "Email, phone number, student number, and national code must each be unique. "
        "Student number, national code, faculty, and field of study are required, "
        "and the field of study must be consistent with the selected faculty. "
        "On success, a confirmation message and the user's email are returned."
    ),
    responses={
        400: {
            "description": (
                "Invalid or duplicate data: email/phone/student number/national code "
                "already registered, missing required fields, or field/faculty mismatch."
            )
        },
    },
)
def register(
    payload: UserCreate,
    db: Annotated[Session, Depends(get_db)],
) -> UserCreatedResponse:
    user = auth.register_user(db, payload)
    return UserCreatedResponse(
        email=user.email, message="حساب کاربری با موفقیت ساخته شد."
    )


@router.post(
    "/login",
    response_model=Token,
    summary="Log in and obtain an access token",
    description=(
        "Authenticate using email (passed in the 'username' field) and password. "
        "On success, a JWT Bearer token is returned. "
        "The token must be sent in the Authorization header for protected endpoints."
    ),
    responses={
        401: {"description": "Incorrect email or password."},
        403: {"description": "The account is deactivated."},
    },
)
def login(
    form_data: Annotated[OAuth2PasswordRequestForm, Depends()],
    db: Annotated[Session, Depends(get_db)],
) -> Token:
    user = auth.authenticate_user(
        db, email=form_data.username, password=form_data.password
    )
    token = auth.create_token_for_user(user)
    return Token(access_token=token, token_type="bearer")


@router.get(
    "/me",
    response_model=UserMe,
    summary="Get the current user's profile",
    description=(
        "Return the profile of the authenticated user based on the JWT token. "
        "The request must include a valid Bearer token in the Authorization header."
    ),
    responses={
        401: {"description": "Invalid or expired token."},
    },
)
def read_me(current_user: CurrentUser) -> UserMe:
    return current_user
