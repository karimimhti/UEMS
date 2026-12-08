# app/services/event.py

from datetime import datetime, timezone

from app.enums.event_category import EventCategory
from app.enums.user_role import UserRole
from app.models import Event, User
from app.repositories import EventRepository, RegistrationRepository
from app.schemas.event import EventCreate, EventUpdate
from app.services import registration as registration_service
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

ALLOWED_EVENT_STATUSES = {
    "upcoming",
    "ongoing",
    "completed",
    "cancelled",
}


def _utc_now() -> datetime:
    return datetime.now(timezone.utc)


def _to_utc(value: datetime) -> datetime:
    """
    Keep datetime timezone-aware and normalize it to UTC.
    Naive datetimes are rejected.
    """

    if value.tzinfo is None or value.utcoffset() is None:
        raise ValueError("Datetime must include timezone information.")

    return value.astimezone(timezone.utc)


def _validate_future_event_times(
    start_time: datetime,
    end_time: datetime,
    now: datetime | None = None,
) -> None:
    now = now or _utc_now()

    start_time = _to_utc(start_time)
    end_time = _to_utc(end_time)

    if start_time <= now:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="زمان شروع رویداد باید در آینده باشد.",
        )

    if end_time <= now:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="زمان پایان رویداد باید در آینده باشد.",
        )

    if end_time <= start_time:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="زمان پایان رویداد باید بعد از زمان شروع باشد.",
        )


def _ensure_can_manage(event: Event, user: User) -> None:
    if user.role == UserRole.ADMIN:
        return

    if event.organizer_id != user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="شما فقط مجاز به مدیریت رویداد های خود هستید.",
        )


def _decorate_with_capacity(
    event: Event,
    confirmed: int,
    waitlisted: int,
) -> dict:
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
        "confirmed_count": confirmed,
        "waitlisted_count": waitlisted,
        "remaining_capacity": max(
            event.capacity - confirmed,
            0,
        ),
        "organizer": event.organizer,
    }


def create_event(
    db: Session,
    payload: EventCreate,
    user: User,
) -> Event:
    event_repo = EventRepository(db)

    start_time = _to_utc(payload.start_time)
    end_time = _to_utc(payload.end_time)

    _validate_future_event_times(
        start_time=start_time,
        end_time=end_time,
    )

    try:
        event = event_repo.create(
            title=payload.title,
            description=payload.description,
            category=payload.category,
            start_time=start_time,
            end_time=end_time,
            location=payload.location,
            capacity=payload.capacity,
            organizer_id=user.id,
        )

        db.commit()
        db.refresh(event)

        return event

    except Exception:
        db.rollback()
        raise


def list_upcoming_events(
    db: Session,
    search: str | None = None,
    category: EventCategory | None = None,
    skip: int = 0,
    limit: int = 20,
) -> tuple[list[dict], int]:
    event_repo = EventRepository(db)
    reg_repo = RegistrationRepository(db)

    now = _utc_now()

    events, total = event_repo.list_upcoming(
        now=now,
        search=search,
        category=category,
        skip=skip,
        limit=limit,
    )

    items = [
        _decorate_with_capacity(
            event,
            confirmed=reg_repo.count_confirmed(event.id),
            waitlisted=reg_repo.count_waitlisted(event.id),
        )
        for event in events
    ]

    return items, total


def list_manage_events(
    db: Session,
    user: User,
    search: str | None = None,
    category: EventCategory | None = None,
    event_status: str | None = None,
    mine_only: bool = False,
    skip: int = 0,
    limit: int = 20,
) -> tuple[list[dict], int]:

    if event_status is not None and event_status not in ALLOWED_EVENT_STATUSES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="وضعیت انتخاب‌ شده برای رویداد معتبر نیست.",
        )

    event_repo = EventRepository(db)
    reg_repo = RegistrationRepository(db)

    organizer_id = user.id if mine_only else None

    events, total = event_repo.list_all(
        now=_utc_now(),
        search=search,
        category=category,
        event_status=event_status,
        organizer_id=organizer_id,
        skip=skip,
        limit=limit,
    )

    items = [
        _decorate_with_capacity(
            event,
            confirmed=reg_repo.count_confirmed(event.id),
            waitlisted=reg_repo.count_waitlisted(event.id),
        )
        for event in events
    ]

    return items, total


def get_event_detail(
    db: Session,
    event_id: int,
) -> dict:
    event_repo = EventRepository(db)
    reg_repo = RegistrationRepository(db)

    event = event_repo.get_with_organizer(event_id)

    if event is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="رویداد مورد نظر یافت نشد.",
        )

    return _decorate_with_capacity(
        event,
        confirmed=reg_repo.count_confirmed(event.id),
        waitlisted=reg_repo.count_waitlisted(event.id),
    )


def get_event_participants(
    db: Session,
    event_id: int,
    user: User,
) -> dict:
    event_repo = EventRepository(db)

    event = event_repo.get(event_id)

    if event is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="رویداد موردنظر یافت نشد.",
        )

    _ensure_can_manage(event, user)

    return registration_service.list_event_participants(
        db,
        event_id,
    )


def update_event(
    db: Session,
    event_id: int,
    payload: EventUpdate,
    user: User,
) -> Event:
    event_repo = EventRepository(db)
    reg_repo = RegistrationRepository(db)

    event = event_repo.get(event_id)

    if event is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="رویداد مورد نظر یافت نشد.",
        )

    _ensure_can_manage(event, user)

    now = _utc_now()
    event_start = _to_utc(event.start_time)

    if event_start <= now:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="امکان ویرایش رویدادی که شروع شده است وجود ندارد.",
        )

    data = payload.model_dump(exclude_unset=True)

    if "start_time" in data and data["start_time"] is not None:
        data["start_time"] = _to_utc(data["start_time"])

    if "end_time" in data and data["end_time"] is not None:
        data["end_time"] = _to_utc(data["end_time"])

    new_start = _to_utc(data.get("start_time") or event.start_time)

    new_end = _to_utc(data.get("end_time") or event.end_time)

    _validate_future_event_times(
        start_time=new_start,
        end_time=new_end,
        now=now,
    )

    if "capacity" in data and data["capacity"] is not None:
        confirmed = reg_repo.count_confirmed(event_id)

        if data["capacity"] < confirmed:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "ظرفیت جدید نمی ‌تواند کمتر از تعداد ثبت‌ نام‌های "
                    f"قطعی رویداد ({confirmed} نفر) باشد."
                ),
            )

    capacity_increased = (
        "capacity" in data
        and data["capacity"] is not None
        and data["capacity"] > event.capacity
    )

    try:
        for field, value in data.items():
            setattr(event, field, value)

        db.commit()
        db.refresh(event)

        if capacity_increased:
            registration_service.promote_waitlisted_after_capacity_increase(
                db,
                event_id,
            )

        return event

    except Exception:
        db.rollback()
        raise


def cancel_event(
    db: Session,
    event_id: int,
    user: User,
) -> Event:
    event_repo = EventRepository(db)

    event = event_repo.get(event_id)

    if event is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="رویداد مورد نظر یافت نشد.",
        )

    _ensure_can_manage(event, user)

    if event.is_cancelled:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="این رویداد قبلا لغو شده است.",
        )

    if _to_utc(event.start_time) <= _utc_now():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="امکان لغو رویدادی که شروع شده است وجود ندارد.",
        )

    try:
        event.is_cancelled = True

        db.commit()
        db.refresh(event)

        return event

    except Exception:
        db.rollback()
        raise


def list_organizer_events(
    db: Session,
    organizer: User,
) -> list[dict]:
    event_repo = EventRepository(db)
    reg_repo = RegistrationRepository(db)

    events = event_repo.list_by_organizer(organizer.id)

    return [
        _decorate_with_capacity(
            event,
            confirmed=reg_repo.count_confirmed(event.id),
            waitlisted=reg_repo.count_waitlisted(event.id),
        )
        for event in events
    ]
