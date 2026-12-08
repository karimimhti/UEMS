# app/models/event.py


from datetime import datetime, timezone

from app.db.base import Base
from app.enums.event_category import EventCategory
from sqlalchemy import Boolean, Column, DateTime
from sqlalchemy import Enum as SAEnum
from sqlalchemy import ForeignKey, Integer, String, func
from sqlalchemy.orm import relationship


class Event(Base):
    __tablename__ = "events"

    id = Column(
        Integer,
        primary_key=True,
        index=True,
    )

    title = Column(
        String,
        nullable=False,
    )

    description = Column(
        String,
        nullable=True,
    )

    category = Column(
        SAEnum(
            EventCategory,
            values_callable=lambda items: [item.value for item in items],
        ),
        nullable=False,
    )

    # PostgreSQL: TIMESTAMP WITH TIME ZONE
    # Application convention: store UTC-aware datetimes.
    start_time = Column(
        DateTime(timezone=True),
        nullable=False,
    )

    end_time = Column(
        DateTime(timezone=True),
        nullable=False,
    )

    location = Column(
        String,
        nullable=False,
    )

    capacity = Column(
        Integer,
        nullable=False,
    )

    is_cancelled = Column(
        Boolean,
        default=False,
        nullable=False,
    )

    organizer_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
    )

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    organizer = relationship("User")

    registrations = relationship(
        "Registration",
        back_populates="event",
        cascade="all, delete-orphan",
    )
