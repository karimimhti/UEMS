# app/services/registration.py

from datetime import datetime, timezone

from app.enums.registration_status import RegistrationStatus
from app.enums.user_role import UserRole
from app.models import Event, Registration, User
from app.repositories import EventRepository, RegistrationRepository
from fastapi import HTTPException, status
from sqlalchemy.orm import Session


def _utc_now_naive() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


def _to_utc_naive(value: datetime) -> datetime:
    if value.tzinfo is not None:
        return value.astimezone(timezone.utc).replace(tzinfo=None)

    return value


def _validate_event_open_for_registration(event: Event) -> None:
    if event.is_cancelled:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="برای رویدادی که لغو شده، نمی‌توان ثبت‌ نام کرد.",
        )

    if _to_utc_naive(event.start_time) <= _utc_now_naive():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="برای رویدادی که شروع شده، نمی‌توان ثبت‌ نام کرد.",
        )


def register_for_event(
    db: Session,
    event_id: int,
    student: User,
) -> Registration:
    event_repo = EventRepository(db)
    reg_repo = RegistrationRepository(db)

    event = event_repo.get_with_lock(event_id)

    if event is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="رویداد پیدا نشد.",
        )

    _validate_event_open_for_registration(event)

    existing_registration = reg_repo.get_by_user_and_event(
        student.id,
        event_id,
    )

    if existing_registration is not None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="شما قبلا برای این رویداد ثبت‌ نام کرده‌اید.",
        )

    confirmed = reg_repo.count_confirmed(event_id)

    new_status = (
        RegistrationStatus.CONFIRMED
        if confirmed < event.capacity
        else RegistrationStatus.WAITLISTED
    )

    registration = reg_repo.create(
        user_id=student.id,
        event_id=event_id,
        status=new_status,
    )

    db.commit()
    db.refresh(registration)

    return registration


def cancel_registration(
    db: Session,
    event_id: int,
    student: User,
) -> None:
    event_repo = EventRepository(db)
    reg_repo = RegistrationRepository(db)

    event = event_repo.get_with_lock(event_id)

    if event is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="رویداد پیدا نشد.",
        )

    if _to_utc_naive(event.start_time) <= _utc_now_naive():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=("برای رویدادی که شروع شده، نمی‌ توان ثبت‌ نام را لغو کرد."),
        )

    registration = reg_repo.get_by_user_and_event(
        student.id,
        event_id,
    )

    if registration is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="شما برای این رویداد ثبت‌ نام نکرده‌اید.",
        )

    was_confirmed = registration.status == RegistrationStatus.CONFIRMED

    reg_repo.delete(registration)

    if was_confirmed:
        next_registration = reg_repo.get_next_waitlisted(event_id)

        if next_registration is not None:
            next_registration.status = RegistrationStatus.CONFIRMED

    db.commit()


def promote_waitlisted_after_capacity_increase(
    db: Session,
    event_id: int,
) -> None:
    event_repo = EventRepository(db)
    reg_repo = RegistrationRepository(db)

    event = event_repo.get_with_lock(event_id)

    if event is None:
        return

    confirmed = reg_repo.count_confirmed(event_id)
    available_slots = event.capacity - confirmed

    if available_slots <= 0:
        return

    waitlisted = reg_repo.get_waitlisted_batch(
        event_id,
        limit=available_slots,
    )

    for registration in waitlisted:
        registration.status = RegistrationStatus.CONFIRMED

    db.commit()


def _build_event_payload(event: Event) -> dict:
    return {
        "id": event.id,
        "title": event.title,
        "description": event.description,
        "category": event.category,
        "start_time": event.start_time,
        "end_time": event.end_time,
        "location": event.location,
        "capacity": event.capacity,
        "is_cancelled": event.is_cancelled,
        "organizer_id": event.organizer_id,
        "created_at": event.created_at,
        "updated_at": event.updated_at,
    }


def list_my_registrations(
    db: Session,
    student: User,
) -> list[dict]:
    reg_repo = RegistrationRepository(db)

    registrations = reg_repo.list_by_user(student.id)

    result: list[dict] = []

    for registration in registrations:
        queue_position = None

        if registration.status == RegistrationStatus.WAITLISTED:
            queue_position = (
                reg_repo.count_waitlisted_before(
                    registration.event_id,
                    registration,
                )
                + 1
            )

        result.append(
            {
                "id": registration.id,
                "user_id": registration.user_id,
                "event_id": registration.event_id,
                "status": registration.status,
                "created_at": registration.created_at,
                "queue_position": queue_position,
                "event": _build_event_payload(registration.event),
            }
        )

    return result


def get_user_event_status(
    db: Session,
    event_id: int,
    student: User,
) -> dict:
    reg_repo = RegistrationRepository(db)

    registration = reg_repo.get_by_user_and_event(
        student.id,
        event_id,
    )

    if registration is None:
        return {
            "status": None,
            "queue_position": None,
        }

    queue_position = None

    if registration.status == RegistrationStatus.WAITLISTED:
        queue_position = (
            reg_repo.count_waitlisted_before(
                event_id,
                registration,
            )
            + 1
        )

    return {
        "status": registration.status,
        "queue_position": queue_position,
    }


def list_event_participants(
    db: Session,
    event_id: int,
) -> dict:
    event_repo = EventRepository(db)
    reg_repo = RegistrationRepository(db)

    event = event_repo.get(event_id)

    if event is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="رویداد پیدا نشد.",
        )

    confirmed = reg_repo.list_confirmed_for_event(event_id)
    waitlisted = reg_repo.list_waitlisted_for_event(event_id)

    def serialize_registration(registration: Registration) -> dict:
        user = registration.user

        return {
            "id": registration.id,
            "user_id": registration.user_id,
            "event_id": registration.event_id,
            "status": registration.status,
            "created_at": registration.created_at,
            "user": {
                "id": user.id,
                "first_name": user.first_name,
                "last_name": user.last_name,
                "email": user.email,
                "student_number": user.student_number,
            },
        }

    return {
        "confirmed": [
            serialize_registration(registration) for registration in confirmed
        ],
        "waitlisted": [
            serialize_registration(registration) for registration in waitlisted
        ],
    }
