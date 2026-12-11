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
    summary="List upcoming events",
    description=(
        "Return a paginated list of upcoming (not yet started) events, newest first. "
        "Each item includes confirmed count, waitlisted count, and remaining capacity. "
        "Results can be filtered by category and by a free-text search. "
    ),
    responses={
        401: {
            "description": "Authentication credentials were not provided or are invalid."
        },
        403: {"description": "The current user does not have student privileges."},
    },
)
def list_events(
    db: Annotated[Session, Depends(get_db)],
    current_user: CurrentStudent,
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
    summary="List events for management",
    description=(
        "Return a paginated list of events for organizers and admins. "
        "Organizers can list all events but may only manage their own; "
        "admins can manage all events. Results can be filtered by category, "
        "status (upcoming, ongoing, completed, cancelled), and restricted to "
        "the current organizer's events via 'mine_only'."
    ),
    responses={
        400: {"description": "Invalid event status value."},
        401: {
            "description": "Authentication credentials were not provided or are invalid."
        },
        403: {
            "description": "The current user does not have organizer or admin privileges."
        },
    },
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
    summary="Get event details",
    description=(
        "Return full details of a specific event, including organizer information, "
        "confirmed count, waitlisted count, and remaining capacity. "
        "Authentication is required."
    ),
    responses={
        401: {
            "description": "Authentication credentials were not provided or are invalid."
        },
        404: {"description": "No event was found with the given ID."},
    },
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
    summary="Get the current user's registration status for an event",
    description=(
        "Return the authenticated user's registration status for the specified event "
        "(e.g., confirmed, waitlisted, cancelled, or not registered), along with "
        "position information when applicable."
    ),
    responses={
        401: {
            "description": "Authentication credentials were not provided or are invalid."
        },
        404: {"description": "No event was found with the given ID."},
    },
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
    summary="Create a new event",
    description=(
        "Create a new event. Organizer or admin access is required. "
        "Start and end times must include timezone information, both must be in the "
        "future, and the end time must be after the start time. "
        "The event's organizer is set to the current user."
    ),
    responses={
        400: {
            "description": (
                "Invalid times: naive datetimes, start/end in the past, "
                "or end time not after start time."
            )
        },
        401: {
            "description": "Authentication credentials were not provided or are invalid."
        },
        403: {
            "description": "The current user does not have organizer or admin privileges."
        },
        422: {"description": "Invalid input data."},
    },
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
    summary="Update an event",
    description=(
        "Update fields of an existing event. Organizers may only update their own "
        "events; admins may update any event. Events that have already started cannot "
        "be edited. If the capacity is changed, it cannot be less than the current "
        "number of confirmed registrations. Increasing capacity automatically promotes "
        "waitlisted users up to the new available slots."
    ),
    responses={
        400: {
            "description": (
                "Rule violation: event already started, invalid times, "
                "or new capacity below confirmed registrations."
            )
        },
        401: {
            "description": "Authentication credentials were not provided or are invalid."
        },
        403: {"description": "The current user is not allowed to manage this event."},
        404: {"description": "No event was found with the given ID."},
        422: {"description": "Invalid input data."},
    },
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
    summary="Cancel an event",
    description=(
        "Mark an event as cancelled. Organizers may only cancel their own events; "
        "admins may cancel any event. An event that has already been cancelled or "
        "has already started cannot be cancelled."
    ),
    responses={
        400: {"description": "The event is already cancelled or has already started."},
        401: {
            "description": "Authentication credentials were not provided or are invalid."
        },
        403: {"description": "The current user is not allowed to manage this event."},
        404: {"description": "No event was found with the given ID."},
    },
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
    summary="List event participants",
    description=(
        "Return the list of participants for the specified event, including both "
        "confirmed and waitlisted registrations. Organizers may only access "
        "participants of their own events; admins may access any event."
    ),
    responses={
        401: {
            "description": "Authentication credentials were not provided or are invalid."
        },
        403: {"description": "The current user is not allowed to manage this event."},
        404: {"description": "No event was found with the given ID."},
    },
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
