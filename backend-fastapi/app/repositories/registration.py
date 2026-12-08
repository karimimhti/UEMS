# app/repositories/registration.py

from app.enums.registration_status import RegistrationStatus
from app.models import Event, Registration
from app.repositories.base import BaseRepository
from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload


class RegistrationRepository(BaseRepository[Registration]):
    def __init__(self, db: Session):
        super().__init__(Registration, db)

    def get_by_user_and_event(self, user_id: int, event_id: int) -> Registration | None:
        return self.db.scalar(
            select(Registration).where(
                Registration.user_id == user_id,
                Registration.event_id == event_id,
            )
        )

    def count_confirmed(self, event_id: int) -> int:
        return (
            self.db.scalar(
                select(func.count(Registration.id)).where(
                    Registration.event_id == event_id,
                    Registration.status == RegistrationStatus.CONFIRMED,
                )
            )
            or 0
        )

    def count_waitlisted(self, event_id: int) -> int:
        return (
            self.db.scalar(
                select(func.count(Registration.id)).where(
                    Registration.event_id == event_id,
                    Registration.status == RegistrationStatus.WAITLISTED,
                )
            )
            or 0
        )

    def get_next_waitlisted(self, event_id: int) -> Registration | None:
        """Oldest waitlisted registration, locked for update."""
        return self.db.scalar(
            select(Registration)
            .where(
                Registration.event_id == event_id,
                Registration.status == RegistrationStatus.WAITLISTED,
            )
            .order_by(Registration.created_at.asc(), Registration.id.asc())
            .limit(1)
            .with_for_update()
        )

    def get_by_id_for_update(
        self,
        registration_id: int,
    ) -> Registration | None:
        return self.db.scalar(
            select(Registration)
            .where(Registration.id == registration_id)
            .with_for_update()
        )

    def get_waitlisted_batch(self, event_id: int, limit: int) -> list[Registration]:
        """Fetch up to `limit` oldest waitlisted registrations, locked."""
        return list(
            self.db.scalars(
                select(Registration)
                .where(
                    Registration.event_id == event_id,
                    Registration.status == RegistrationStatus.WAITLISTED,
                )
                .order_by(Registration.created_at.asc(), Registration.id.asc())
                .limit(limit)
                .with_for_update()
            ).all()
        )

    def list_by_user(self, user_id: int) -> list[Registration]:
        return list(
            self.db.scalars(
                select(Registration)
                .where(Registration.user_id == user_id)
                .options(joinedload(Registration.event).joinedload(Event.organizer))
                .order_by(Registration.created_at.desc())
            ).all()
        )

    def list_confirmed_for_event(self, event_id: int) -> list[Registration]:
        return list(
            self.db.scalars(
                select(Registration)
                .where(
                    Registration.event_id == event_id,
                    Registration.status == RegistrationStatus.CONFIRMED,
                )
                .options(joinedload(Registration.user))
                .order_by(Registration.created_at.asc())
            ).all()
        )

    def list_waitlisted_for_event(self, event_id: int) -> list[Registration]:
        return list(
            self.db.scalars(
                select(Registration)
                .where(
                    Registration.event_id == event_id,
                    Registration.status == RegistrationStatus.WAITLISTED,
                )
                .options(joinedload(Registration.user))
                .order_by(Registration.created_at.asc(), Registration.id.asc())
            ).all()
        )

    def count_waitlisted_before(self, event_id: int, registration: Registration) -> int:
        """Number of waitlisted registrations that come before this one."""
        return (
            self.db.scalar(
                select(func.count(Registration.id)).where(
                    Registration.event_id == event_id,
                    Registration.status == RegistrationStatus.WAITLISTED,
                    (Registration.created_at < registration.created_at)
                    | (
                        (Registration.created_at == registration.created_at)
                        & (Registration.id < registration.id)
                    ),
                )
            )
            or 0
        )
