from fastapi import APIRouter, BackgroundTasks, Depends, status
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.auth.dependencies import get_current_user

from app.models.user import User

from app.schemas.registration import (
    RegistrationResponse,
    MyRegisteredEvent,
    ParticipantResponse
)

from app.services import registration_service

router = APIRouter(
    prefix="/registrations",
    tags=["Registrations"]
)


@router.post(
    "/{event_id}",
    response_model=RegistrationResponse,
    status_code=status.HTTP_201_CREATED
)
def register_for_event(
    event_id: int,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return registration_service.register_for_event(
        db=db,
        event_id=event_id,
        current_user=current_user,
        background_tasks=background_tasks
    )


@router.delete("/{event_id}")
def cancel_registration(
    event_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return registration_service.cancel_registration(
        db=db,
        event_id=event_id,
        current_user=current_user
    )


@router.get(
    "/me",
    response_model=list[MyRegisteredEvent]
)
def get_my_registrations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return registration_service.get_my_registrations(
        db=db,
        current_user=current_user
    )


@router.get(
    "/event/{event_id}",
    response_model=list[ParticipantResponse]
)
def get_event_participants(
    event_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return registration_service.get_event_participants(
        db=db,
        event_id=event_id,
        current_user=current_user
    )