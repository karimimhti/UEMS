# app/repositories/event.py

from datetime import datetime

from app.enums.event_category import EventCategory
from app.models.event import Event
from app.repositories.base import BaseRepository
from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload


class EventRepository(BaseRepository[Event]):
    def __init__(self, db: Session):
        super().__init__(Event, db)

    def get_with_lock(self, event_id: int) -> Event | None:
        return self.db.scalar(
            select(Event).where(Event.id == event_id).with_for_update()
        )

    def get_with_organizer(self, event_id: int) -> Event | None:
        return self.db.scalar(
            select(Event)
            .where(Event.id == event_id)
            .options(joinedload(Event.organizer))
        )

    def list_upcoming(
        self,
        now: datetime,
        search: str | None = None,
        category: EventCategory | None = None,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[Event], int]:
        conditions = [
            Event.is_cancelled.is_(False),
            Event.start_time > now,
        ]

        if search:
            conditions.append(Event.title.ilike(f"%{search}%"))

        if category is not None:
            conditions.append(Event.category == category)

        total = (
            self.db.scalar(select(func.count()).select_from(Event).where(*conditions))
            or 0
        )

        events = list(
            self.db.scalars(
                select(Event)
                .where(*conditions)
                .options(joinedload(Event.organizer))
                .order_by(Event.start_time.asc())
                .offset(skip)
                .limit(limit)
            ).all()
        )

        return events, total

    def list_all(
        self,
        now: datetime,
        search: str | None = None,
        category: EventCategory | None = None,
        event_status: str | None = None,
        organizer_id: int | None = None,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[Event], int]:
        conditions = []

        if search:
            conditions.append(Event.title.ilike(f"%{search}%"))

        if category is not None:
            conditions.append(Event.category == category)

        if organizer_id is not None:
            conditions.append(Event.organizer_id == organizer_id)

        if event_status == "upcoming":
            conditions.extend(
                [
                    Event.is_cancelled.is_(False),
                    Event.start_time > now,
                ]
            )

        elif event_status == "ongoing":
            conditions.extend(
                [
                    Event.is_cancelled.is_(False),
                    Event.start_time <= now,
                    Event.end_time > now,
                ]
            )

        elif event_status == "completed":
            conditions.extend(
                [
                    Event.is_cancelled.is_(False),
                    Event.end_time <= now,
                ]
            )

        elif event_status == "cancelled":
            conditions.append(Event.is_cancelled.is_(True))

        total = (
            self.db.scalar(select(func.count()).select_from(Event).where(*conditions))
            or 0
        )

        events = list(
            self.db.scalars(
                select(Event)
                .where(*conditions)
                .options(joinedload(Event.organizer))
                .order_by(Event.created_at.desc(), Event.id.desc())
                .offset(skip)
                .limit(limit)
            ).all()
        )

        return events, total

    def list_by_organizer(self, organizer_id: int) -> list[Event]:
        return list(
            self.db.scalars(
                select(Event)
                .where(Event.organizer_id == organizer_id)
                .options(joinedload(Event.organizer))
                .order_by(Event.start_time.asc())
            ).all()
        )
