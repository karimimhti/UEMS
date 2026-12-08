# app/schemas/__init__.py

from .event import (
    EventBase,
    EventCreate,
    EventDetail,
    EventList,
    EventRead,
    EventUpdate,
    EventWithCapacity,
)
from .registration import (
    EventParticipants,
    EventRegistrationStatus,
    MyRegistrationRead,
    RegistrationCreate,
    RegistrationRead,
    RegistrationWithEvent,
    RegistrationWithUser,
)
from .token import Token, TokenPayload
from .user import (
    UserActiveUpdate,
    UserBase,
    UserCreate,
    UserCreatedResponse,
    UserList,
    UserMe,
    UserRead,
    UserRoleUpdate,
    UserSummary,
    UserUpdate,
)

__all__ = [
    "Token",
    "TokenPayload",
    "UserBase",
    "UserCreate",
    "UserUpdate",
    "UserRead",
    "UserSummary",
    "UserRoleUpdate",
    "UserActiveUpdate",
    "UserList",
    "EventBase",
    "EventCreate",
    "EventUpdate",
    "EventRead",
    "EventWithCapacity",
    "EventDetail",
    "EventList",
    "RegistrationCreate",
    "RegistrationRead",
    "RegistrationWithUser",
    "RegistrationWithEvent",
    "MyRegistrationRead",
    "EventParticipants",
    "EventRegistrationStatus",
    "UserCreatedResponse",
    "UserMe",
]
