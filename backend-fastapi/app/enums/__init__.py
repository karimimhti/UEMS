# app/enums/__init__.py

from .event_category import EventCategory
from .faculty import Faculty
from .field_faculty_mapping import (
    FIELD_TO_FACULTY,
    get_faculty_for_field,
    get_fields_by_faculty,
)
from .field_of_study import FieldOfStudy
from .registration_status import RegistrationStatus
from .user_role import UserRole

__all__ = [
    "UserRole",
    "EventCategory",
    "RegistrationStatus",
    "Faculty",
    "FieldOfStudy",
    "FIELD_TO_FACULTY",
    "get_faculty_for_field",
    "get_fields_by_faculty",
]
