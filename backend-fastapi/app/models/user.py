# app/models/user.py

import datetime

from app.db.base import Base
from app.enums import Faculty, FieldOfStudy, UserRole
from sqlalchemy import Boolean, Column, DateTime
from sqlalchemy import Enum
from sqlalchemy import Enum as SAEnum
from sqlalchemy import Integer, String, func


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    first_name = Column(String(32), nullable=False)
    last_name = Column(String(64), nullable=False)
    email = Column(String(64), unique=True, index=True, nullable=False)
    phone_number = Column(String(11), unique=True, index=True, nullable=False)
    hashed_password = Column(String(512), nullable=False)
    student_number = Column(String(11), unique=True, index=True, nullable=True)
    national_code = Column(String(10), unique=True, index=True, nullable=False)
    faculty = Column(
        SAEnum(Faculty, values_callable=lambda x: [e.value for e in x]),
        nullable=True,
    )
    field_of_study = Column(
        SAEnum(FieldOfStudy, values_callable=lambda x: [e.value for e in x]),
        nullable=True,
    )
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.datetime.now(datetime.timezone.utc),
        nullable=False,
    )
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )
    role = Column(
        SAEnum(UserRole, values_callable=lambda x: [e.value for e in x]),
        default=UserRole.STUDENT,
        nullable=False,
    )

    @property
    def full_name(self) -> str:
        return f"{self.first_name} {self.last_name}"
