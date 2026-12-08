# app/schemas/event.py


from datetime import datetime, timezone

from app.enums.event_category import EventCategory
from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from .user import UserSummary

# --------------------------------------------------
# Helpers
# --------------------------------------------------


def _normalize_datetime(value: datetime) -> datetime:
    """
    Require timezone-aware datetime and normalize it to UTC.
    """

    if value.tzinfo is None or value.utcoffset() is None:
        raise ValueError("تاریخ و ساعت باید دارای timezone باشند.")

    return value.astimezone(timezone.utc)


def _validate_event_times(
    start_time: datetime,
    end_time: datetime,
) -> None:
    start = _normalize_datetime(start_time)
    end = _normalize_datetime(end_time)

    if end <= start:
        raise ValueError("زمان پایان باید بعد از زمان شروع باشد")


# --------------------------------------------------
# Event Base
# --------------------------------------------------


class EventBase(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: str | None = Field(default=None, max_length=2000)
    category: EventCategory
    start_time: datetime
    end_time: datetime
    location: str = Field(min_length=1, max_length=200)
    capacity: int = Field(gt=0, strict=True)

    @field_validator("title", "location")
    @classmethod
    def validate_required_text(cls, value: str) -> str:
        value = value.strip()

        if not value:
            raise ValueError("این فیلد نمی‌تواند خالی باشد")

        return value

    @field_validator("description")
    @classmethod
    def normalize_description(
        cls,
        value: str | None,
    ) -> str | None:
        if value is None:
            return None

        value = value.strip()

        return value or None

    @field_validator("start_time", "end_time")
    @classmethod
    def normalize_times(cls, value: datetime) -> datetime:
        return _normalize_datetime(value)


# --------------------------------------------------
# Event Create
# --------------------------------------------------


class EventCreate(EventBase):

    @model_validator(mode="after")
    def validate_times(self):
        _validate_event_times(
            self.start_time,
            self.end_time,
        )

        return self


# --------------------------------------------------
# Event Update
# --------------------------------------------------


class EventUpdate(BaseModel):
    title: str | None = Field(
        default=None,
        min_length=1,
        max_length=200,
    )

    description: str | None = Field(
        default=None,
        max_length=2000,
    )

    category: EventCategory | None = None

    start_time: datetime | None = None
    end_time: datetime | None = None

    location: str | None = Field(
        default=None,
        min_length=1,
        max_length=200,
    )

    capacity: int | None = Field(
        default=None,
        gt=0,
        strict=True,
    )

    @field_validator(
        "title",
        "category",
        "start_time",
        "end_time",
        "location",
        "capacity",
        mode="before",
    )
    @classmethod
    def validate_not_null(cls, value):
        if value is None:
            raise ValueError("این فیلد نمی‌تواند null باشد")

        return value

    @field_validator("title", "location")
    @classmethod
    def validate_required_text(
        cls,
        value: str | None,
    ) -> str | None:
        if value is None:
            return value

        value = value.strip()

        if not value:
            raise ValueError("این فیلد نمی‌تواند خالی باشد")

        return value

    @field_validator("description")
    @classmethod
    def normalize_description(
        cls,
        value: str | None,
    ) -> str | None:
        if value is None:
            return None

        value = value.strip()

        return value or None

    @field_validator("start_time", "end_time")
    @classmethod
    def normalize_times(
        cls,
        value: datetime | None,
    ) -> datetime | None:
        if value is None:
            return None

        return _normalize_datetime(value)

    @model_validator(mode="after")
    def validate_times(self):
        if self.start_time is not None and self.end_time is not None:
            _validate_event_times(
                self.start_time,
                self.end_time,
            )

        return self


# --------------------------------------------------
# Event Read
# --------------------------------------------------


class EventRead(EventBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    organizer_id: int
    is_cancelled: bool
    created_at: datetime
    updated_at: datetime


# --------------------------------------------------
# Event With Capacity
# --------------------------------------------------


class EventWithCapacity(EventRead):
    confirmed_count: int
    waitlisted_count: int
    remaining_capacity: int
    organizer: UserSummary


# --------------------------------------------------
# Event Detail
# --------------------------------------------------


class EventDetail(EventWithCapacity):
    pass


# --------------------------------------------------
# Event List
# --------------------------------------------------


class EventList(BaseModel):
    items: list[EventWithCapacity]
    total: int
