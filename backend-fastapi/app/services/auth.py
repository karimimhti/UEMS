# app/services/auth.py

from app.core.security import create_access_token, hash_password, verify_password
from app.enums import get_faculty_for_field
from app.enums.user_role import UserRole
from app.models.user import User
from app.repositories.user import UserRepository
from app.schemas import UserCreate
from fastapi import HTTPException, status
from sqlalchemy.orm import Session


def register_user(db: Session, payload: UserCreate) -> User:
    user_repo = UserRepository(db)

    if user_repo.get_by_email(payload.email):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="آدرس ایمیل وارد شده قبلا ثبت شده است.",
        )

    if db.query(User).filter(User.phone_number == payload.phone_number).first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="شماره تلفن وارد شده قبلا ثبت شده است.",
        )

    if payload.student_number and user_repo.get_by_student_number(
        payload.student_number
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="شماره دانشجویی وارد شده قبلا ثبت شده است.",
        )

    if payload.national_code and user_repo.get_by_national_code(payload.national_code):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="کد ملی وارد شده از قبل ثبت شده است.",
        )

    if not payload.student_number or not payload.national_code:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="شماره دانشجویی و کد ملی الزامی است.",
        )

    if not payload.faculty or not payload.field_of_study:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="دانشکده و رشته تحصیلی الزامی است.",
        )

    if get_faculty_for_field(payload.field_of_study) != payload.faculty:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="رشته تحصیلی با دانشکده متناسب نیست.",
        )

    user = user_repo.create(
        first_name=payload.first_name,
        last_name=payload.last_name,
        email=payload.email,
        phone_number=payload.phone_number,
        hashed_password=hash_password(payload.password),
        student_number=payload.student_number,
        national_code=payload.national_code,
        faculty=payload.faculty,
        field_of_study=payload.field_of_study,
        role=UserRole.STUDENT,
        is_active=True,
    )
    db.commit()
    db.refresh(user)
    return user


def authenticate_user(db: Session, email: str, password: str) -> User:
    user_repo = UserRepository(db)
    user = user_repo.get_by_email(email)

    if user is None or not verify_password(password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="اطلاعات وارد شده نادرست است.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="حساب کاربری شما غیرفعال است.",
        )

    return user


def create_token_for_user(user: User) -> str:
    return create_access_token(subject=user.id)
