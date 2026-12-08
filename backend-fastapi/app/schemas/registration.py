# app/schemas/registration.py

from datetime import datetime

from app.enums.registration_status import RegistrationStatus
from pydantic import BaseModel, ConfigDict

from .event import EventRead
from .user import UserSummary


class RegistrationBase(BaseModel):
    pass


class RegistrationCreate(BaseModel):
    event_id: int


class RegistrationRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    event_id: int
    status: RegistrationStatus
    created_at: datetime


class RegistrationWithUser(RegistrationRead):
    user: UserSummary


class RegistrationWithEvent(RegistrationRead):
    event: EventRead


class MyRegistrationRead(RegistrationWithEvent):
    """Used in 'My Events' for students."""

    queue_position: int | None = None


class EventParticipants(BaseModel):
    """Used by organizers to view confirmed and waitlisted participants."""

    confirmed: list[RegistrationWithUser]
    waitlisted: list[RegistrationWithUser]


class EventRegistrationStatus(BaseModel):
    """Used on event detail page to show current user's registration status."""

    status: RegistrationStatus | None
    queue_position: int | None = None
