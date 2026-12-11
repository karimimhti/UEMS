# app/api/v1/registrations.py

from typing import Annotated

from app.api.deps import CurrentStudent
from app.db.session import get_db
from app.schemas.registration import MyRegistrationRead, RegistrationRead
from app.services import registration as registration_service
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

router = APIRouter(prefix="/registrations", tags=["registrations"])


@router.post(
    "/events/{event_id}",
    response_model=RegistrationRead,
    status_code=status.HTTP_201_CREATED,
    summary="Register for an event",
    description=(
        "Register the authenticated student for the specified event. "
        "If confirmed registrations are below the event capacity, the registration "
        "is created as 'CONFIRMED'; otherwise it is added to the waitlist as "
        "'WAITLISTED'. Registration is not allowed for cancelled events or events "
        "that have already started, and duplicate registrations are rejected. "
        "Student access is required."
    ),
    responses={
        400: {
            "description": (
                "Rule violation: event is cancelled, event has already started, "
                "or the student is already registered for this event."
            )
        },
        401: {
            "description": "Authentication credentials were not provided or are invalid."
        },
        403: {"description": "The current user does not have student privileges."},
        404: {"description": "No event was found with the given ID."},
    },
)
def register(
    event_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: CurrentStudent,
) -> RegistrationRead:
    return registration_service.register_for_event(db, event_id, current_user)


@router.delete(
    "/events/{event_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Cancel a registration",
    description=(
        "Cancel the authenticated student's registration for the specified event. "
        "If the cancelled registration was 'CONFIRMED', the first user on the "
        "waitlist (if any) is automatically promoted to 'CONFIRMED'. "
        "Cancellation is not allowed for events that have already started. "
        "On success, no content is returned. Student access is required."
    ),
    responses={
        400: {
            "description": "The event has already started; cancellation is not allowed."
        },
        401: {
            "description": "Authentication credentials were not provided or are invalid."
        },
        403: {"description": "The current user does not have student privileges."},
        404: {
            "description": (
                "No event was found with the given ID, or the student is not "
                "registered for this event."
            )
        },
        204: {"description": "Registration cancelled successfully."},
    },
)
def cancel(
    event_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: CurrentStudent,
) -> None:
    registration_service.cancel_registration(db, event_id, current_user)


@router.get(
    "/me",
    response_model=list[MyRegistrationRead],
    summary="List my registrations",
    description=(
        "Return all registrations of the authenticated student, including the "
        "associated event details. For waitlisted registrations, the 1-based "
        "queue position is included. Student access is required."
    ),
    responses={
        401: {
            "description": "Authentication credentials were not provided or are invalid."
        },
        403: {"description": "The current user does not have student privileges."},
    },
)
def my_registrations(
    db: Annotated[Session, Depends(get_db)],
    current_user: CurrentStudent,
) -> list[MyRegistrationRead]:
    data = registration_service.list_my_registrations(db, current_user)
    return [MyRegistrationRead.model_validate(item) for item in data]
