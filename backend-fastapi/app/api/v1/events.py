# app/api/v1/events.py

from typing import Annotated

from app.api.deps import CurrentOrganizerOrAdmin, CurrentStudent, CurrentUser
from app.db.session import get_db
from app.enums.event_category import EventCategory
from app.schemas.event import (
    EventCreate,
    EventDetail,
    EventList,
    EventRead,
    EventUpdate,
)
from app.schemas.registration import EventRegistrationStatus
from app.services import event as event_service
from app.services import registration as registration_service
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

router = APIRouter(
    prefix="/events",
    tags=["events"],
)


@router.get(
    "",
    response_model=EventList,
)
def list_events(
    db: Annotated[Session, Depends(get_db)],
    search: str | None = Query(default=None, max_length=200),
    category: EventCategory | None = Query(default=None),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
) -> EventList:
    items, total = event_service.list_upcoming_events(
        db=db,
        search=search,
        category=category,
        skip=skip,
        limit=limit,
    )

    return EventList(
        items=items,
        total=total,
    )


@router.get(
    "/manage",
    response_model=EventList,
)
def manage_events(
    db: Annotated[Session, Depends(get_db)],
    current_user: CurrentOrganizerOrAdmin,
    search: str | None = Query(default=None, max_length=200),
    category: EventCategory | None = Query(default=None),
    event_status: str | None = Query(default=None),
    mine_only: bool = Query(default=False),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
) -> EventList:
    items, total = event_service.list_manage_events(
        db=db,
        user=current_user,
        search=search,
        category=category,
        event_status=event_status,
        mine_only=mine_only,
        skip=skip,
        limit=limit,
    )

    return EventList(
        items=items,
        total=total,
    )


@router.get(
    "/{event_id}",
    response_model=EventDetail,
)
def get_event(
    event_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: CurrentUser,
) -> EventDetail:
    data = event_service.get_event_detail(
        db,
        event_id,
    )

    return EventDetail.model_validate(data)


@router.get(
    "/{event_id}/my-status",
    response_model=EventRegistrationStatus,
)
def get_my_event_status(
    event_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: CurrentUser,
) -> EventRegistrationStatus:
    data = registration_service.get_user_event_status(
        db,
        event_id,
        current_user,
    )

    return EventRegistrationStatus(**data)


@router.post(
    "",
    response_model=EventRead,
    status_code=status.HTTP_201_CREATED,
)
def create_event(
    payload: EventCreate,
    db: Annotated[Session, Depends(get_db)],
    current_user: CurrentOrganizerOrAdmin,
) -> EventRead:
    return event_service.create_event(
        db,
        payload,
        current_user,
    )


@router.patch(
    "/{event_id}",
    response_model=EventRead,
)
def update_event(
    event_id: int,
    payload: EventUpdate,
    db: Annotated[Session, Depends(get_db)],
    current_user: CurrentOrganizerOrAdmin,
) -> EventRead:
    return event_service.update_event(
        db,
        event_id,
        payload,
        current_user,
    )


@router.post(
    "/{event_id}/cancel",
    response_model=EventRead,
)
def cancel_event(
    event_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: CurrentOrganizerOrAdmin,
) -> EventRead:
    return event_service.cancel_event(
        db,
        event_id,
        current_user,
    )


@router.get(
    "/{event_id}/participants",
)
def get_participants(
    event_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: CurrentOrganizerOrAdmin,
) -> dict:
    return event_service.get_event_participants(
        db,
        event_id,
        current_user,
    )


@router.delete(
    "/admin/{registration_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def admin_remove_registration(
    registration_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: CurrentOrganizerOrAdmin,
) -> None:
    registration_service.admin_remove_registration(
        db,
        registration_id,
        current_user,
    )
