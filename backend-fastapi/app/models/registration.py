# app/models/registration.py

from app.db.base import Base
from app.enums.registration_status import RegistrationStatus
from sqlalchemy import Column, DateTime
from sqlalchemy import Enum
from sqlalchemy import Enum as SAEnum
from sqlalchemy import ForeignKey, Integer, UniqueConstraint, func
from sqlalchemy.orm import relationship


class Registration(Base):
    __tablename__ = "registrations"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    event_id = Column(Integer, ForeignKey("events.id"), nullable=False)
    status = Column(
        SAEnum(RegistrationStatus, values_callable=lambda x: [e.value for e in x]),
        nullable=False,
    )
    created_at = Column(DateTime, server_default=func.now(), nullable=False)

    user = relationship("User")
    event = relationship("Event", back_populates="registrations")

    __table_args__ = (UniqueConstraint("user_id", "event_id", name="_user_event_uc"),)
