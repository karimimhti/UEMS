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
)
def register(
    payload: UserCreate,
    db: Annotated[Session, Depends(get_db)],
) -> UserCreatedResponse:
    user = auth.register_user(db, payload)
    return UserCreatedResponse(
        email=user.email, message="حساب کاربری با موفقیت ساخته شد."
    )


@router.post("/login", response_model=Token)
def login(
    form_data: Annotated[OAuth2PasswordRequestForm, Depends()],
    db: Annotated[Session, Depends(get_db)],
) -> Token:
    user = auth.authenticate_user(
        db, email=form_data.username, password=form_data.password
    )
    token = auth.create_token_for_user(user)
    return Token(access_token=token, token_type="bearer")


@router.get("/me", response_model=UserMe)
def read_me(current_user: CurrentUser) -> UserMe:
    return current_user
