# app/schemas/user.py


import re
from datetime import datetime
from typing import Literal

from app.enums.faculty import Faculty
from app.enums.field_of_study import FieldOfStudy
from app.enums.user_role import UserRole
from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

PERSIAN_NAME_REGEX = re.compile(r"^[\u0600-\u06FF\s]+$")


def _is_valid_national_code(code: str) -> bool:
    """Validate Iranian national code using the official check-digit algorithm."""

    if not re.fullmatch(r"\d{10}", code):
        return False

    if re.fullmatch(r"(\d)\1{9}", code):
        return False

    digits = [int(d) for d in code]

    checksum = sum(d * (10 - i) for i, d in enumerate(digits[:9]))

    remainder = checksum % 11
    check_digit = digits[9]

    return check_digit == remainder if remainder < 2 else check_digit == 11 - remainder


class UserBase(BaseModel):
    first_name: str = Field(min_length=3, max_length=32)
    last_name: str = Field(min_length=3, max_length=32)
    email: EmailStr


class UserCreate(UserBase):
    password: str = Field(min_length=8, max_length=128)
    phone_number: str = Field(min_length=11, max_length=11)
    student_number: str = Field(min_length=11, max_length=11)
    national_code: str = Field(min_length=10, max_length=10)
    faculty: Faculty
    field_of_study: FieldOfStudy

    @field_validator("phone_number")
    @classmethod
    def validate_phone_number(cls, v: str) -> str:
        if not re.fullmatch(r"09\d{9}", v):
            raise ValueError("شماره تلفن باید با 09 شروع شده و 11 رقم باشد.")
        return v

    @field_validator("first_name", "last_name")
    @classmethod
    def validate_persian_name(cls, v: str) -> str:
        value = v.strip()

        if not PERSIAN_NAME_REGEX.fullmatch(value):
            raise ValueError("اسم باید فقط حروف فارسی و فاصله باشد.")

        return value

    @field_validator("student_number")
    @classmethod
    def validate_student_number(cls, v: str) -> str:
        if v is not None and not re.fullmatch(r"\d{11}", v):
            raise ValueError("شماره دانشجویی باید عددی و 11 رقم باشد.")

        return v

    @field_validator("national_code")
    @classmethod
    def validate_national_code(cls, v: str) -> str:
        if not _is_valid_national_code(v):
            raise ValueError("کد ملی نامعتبر است.")

        return v


class UserUpdate(BaseModel):
    first_name: str | None = Field(
        default=None,
        min_length=3,
        max_length=32,
    )
    last_name: str | None = Field(
        default=None,
        min_length=3,
        max_length=32,
    )
    student_number: str | None = Field(
        default=None,
        min_length=11,
        max_length=11,
    )
    national_code: str | None = Field(
        default=None,
        min_length=10,
        max_length=10,
    )
    email: EmailStr | None = None
    faculty: Faculty | None = None
    field_of_study: FieldOfStudy | None = None

    @field_validator("first_name", "last_name")
    @classmethod
    def validate_persian_name(
        cls,
        v: str | None,
    ) -> str | None:

        if v is None:
            return v

        value = v.strip()

        if not PERSIAN_NAME_REGEX.fullmatch(value):
            raise ValueError("اسم باید فقط حروف فارسی و فاصله باشد.")

        return value

    @field_validator("student_number")
    @classmethod
    def validate_student_number(
        cls,
        v: str | None,
    ) -> str | None:

        if v is not None and not re.fullmatch(r"\d{11}", v):
            raise ValueError("شماره دانشجویی باید عددی و 11 رقم باشد.")

        return v

    @field_validator("national_code")
    @classmethod
    def validate_national_code(
        cls,
        v: str | None,
    ) -> str | None:

        if v is not None and not _is_valid_national_code(v):
            raise ValueError("کد ملی نامعتبر است.")

        return v

    @field_validator("faculty", "field_of_study")
    @classmethod
    def validate_not_null(cls, v):
        return v


class UserRead(UserBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    phone_number: str
    student_number: str | None
    national_code: str | None
    faculty: Faculty | None
    field_of_study: FieldOfStudy | None
    role: UserRole
    is_active: bool
    created_at: datetime
    updated_at: datetime


class UserMe(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    first_name: str
    last_name: str
    email: EmailStr
    phone_number: str
    student_number: str | None
    national_code: str
    role: UserRole


class UserCreatedResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    email: EmailStr
    message: str | None = None


class UserSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    first_name: str
    last_name: str
    email: EmailStr
    student_number: str | None


class UserRoleUpdate(BaseModel):
    role: Literal[
        UserRole.STUDENT,
        UserRole.ORGANIZER,
    ]


class UserActiveUpdate(BaseModel):
    is_active: bool


class UserList(BaseModel):
    items: list[UserRead]
    total: int
