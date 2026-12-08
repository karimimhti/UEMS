# app/services/admin.py

from datetime import datetime, timezone

from app.enums.registration_status import RegistrationStatus
from app.enums.user_role import UserRole
from app.models import Event, Registration, User
from app.models.user import User
from app.repositories import EventRepository, RegistrationRepository
from fastapi import HTTPException, status
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session


def list_users(
    db: Session,
    skip: int = 0,
    limit: int = 20,
    role: UserRole | None = None,
    search: str | None = None,
):
    query = db.query(User)

    if role is not None:
        query = query.filter(User.role == role)

    if search and search.strip():
        term = f"%{search.strip()}%"

        query = query.filter(
            or_(
                User.first_name.ilike(term),
                User.last_name.ilike(term),
                User.email.ilike(term),
                User.phone_number.ilike(term),
                User.student_number.ilike(term),
                User.national_code.ilike(term),
            )
        )

    total = query.with_entities(func.count(User.id)).scalar() or 0

    users = query.order_by(User.created_at.desc()).offset(skip).limit(limit).all()

    return users, total


def update_user_role(
    db: Session,
    user_id: int,
    new_role: UserRole,
    current_admin: User,
) -> User:

    user = db.query(User).filter(User.id == user_id).first()

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="کاربر مورد نظر پیدا نشد.",
        )

    if user.id == current_admin.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="امکان تغییر نقش حساب خودتان وجود ندارد.",
        )

    if user.role == UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="امکان تغییر نقش مدیر سیستم وجود ندارد.",
        )

    if new_role not in (UserRole.STUDENT, UserRole.ORGANIZER):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="نقش انتخاب‌ شده معتبر نیست.",
        )

    try:
        if user.role == UserRole.STUDENT and new_role == UserRole.ORGANIZER:
            _remove_student_registrations(
                db=db,
                user_id=user.id,
            )

        user.role = new_role

        db.commit()
        db.refresh(user)

        return user

    except Exception:
        db.rollback()
        raise


def update_user_active(
    db: Session,
    user_id: int,
    is_active: bool,
    current_admin: User,
) -> User:

    user = db.query(User).filter(User.id == user_id).first()

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="کاربر مورد نظر پیدا نشد.",
        )

    if user.id == current_admin.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="امکان تغییر وضعیت حساب خودتان وجود ندارد.",
        )

    if user.role == UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="امکان تغییر وضعیت مدیر سیستم وجود ندارد.",
        )

    user.is_active = is_active

    try:
        db.commit()
        db.refresh(user)
        return user

    except Exception:
        db.rollback()
        raise


def delete_user(
    db: Session,
    user_id: int,
    current_admin: User,
) -> None:

    user = db.query(User).filter(User.id == user_id).first()

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="کاربر مورد نظر پیدا نشد.",
        )

    if user.id == current_admin.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="امکان حذف حساب خودتان وجود ندارد.",
        )

    if user.role == UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="امکان حذف مدیر سیستم وجود ندارد.",
        )

    try:
        db.delete(user)
        db.commit()

    except Exception:
        db.rollback()
        raise


def delete_registration(
    db: Session,
    registration_id: int,
) -> None:
    event_repo = EventRepository(db)
    reg_repo = RegistrationRepository(db)

    registration = db.get(Registration, registration_id)

    if registration is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="ثبت‌ نام مورد نظر یافت نشد.",
        )

    event_id = registration.event_id
    event = event_repo.get_with_lock(event_id)

    if event is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="رویداد مورد نظر یافت نشد.",
        )

    try:
        registration = reg_repo.get_by_id_for_update(registration_id)

        if registration is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="ثبت‌ نام مورد نظر یافت نشد.",
            )

        if event.start_time <= datetime.now(timezone.utc):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="امکان حذف شرکت‌ کنندگان رویدادی که شروع شده است وجود ندارد.",
            )

        was_confirmed = registration.status == RegistrationStatus.CONFIRMED

        reg_repo.delete(registration)

        if was_confirmed:
            next_registration = reg_repo.get_next_waitlisted(event_id)

            if next_registration is not None:
                next_registration.status = RegistrationStatus.CONFIRMED

        db.commit()

    except Exception:
        db.rollback()
        raise


def _remove_student_registrations(
    db: Session,
    user_id: int,
) -> None:
    event_repo = EventRepository(db)
    reg_repo = RegistrationRepository(db)

    event_ids = list(
        db.scalars(
            select(Registration.event_id)
            .where(Registration.user_id == user_id)
            .distinct()
            .order_by(Registration.event_id.asc())
        ).all()
    )

    if not event_ids:
        return

    for event_id in event_ids:
        event = event_repo.get_with_lock(event_id)

        if event is None:
            continue

    registrations = list(
        db.scalars(
            select(Registration)
            .where(Registration.user_id == user_id)
            .order_by(
                Registration.event_id.asc(),
                Registration.created_at.asc(),
                Registration.id.asc(),
            )
            .with_for_update()
        ).all()
    )

    confirmed_to_promote: dict[int, int] = {}

    for registration in registrations:
        if registration.status == RegistrationStatus.CONFIRMED:
            confirmed_to_promote[registration.event_id] = (
                confirmed_to_promote.get(registration.event_id, 0) + 1
            )

        db.delete(registration)

    db.flush()

    for event_id, count in confirmed_to_promote.items():
        for _ in range(count):
            next_registration = reg_repo.get_next_waitlisted(event_id)

            if next_registration is None:
                break

            next_registration.status = RegistrationStatus.CONFIRMED

    db.flush()
