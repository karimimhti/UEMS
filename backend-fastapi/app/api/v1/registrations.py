# app/api/v1/registrations.py

from typing import Annotated

from app.api.deps import CurrentOrganizerOrAdmin, CurrentStudent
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
)
def register(
    event_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: CurrentStudent,
) -> RegistrationRead:
    return registration_service.register_for_event(db, event_id, current_user)


@router.delete("/events/{event_id}", status_code=status.HTTP_204_NO_CONTENT)
def cancel(
    event_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: CurrentStudent,
) -> None:
    registration_service.cancel_registration(db, event_id, current_user)


@router.get("/me", response_model=list[MyRegistrationRead])
def my_registrations(
    db: Annotated[Session, Depends(get_db)],
    current_user: CurrentStudent,
) -> list[MyRegistrationRead]:
    data = registration_service.list_my_registrations(db, current_user)
    return [MyRegistrationRead.model_validate(item) for item in data]
