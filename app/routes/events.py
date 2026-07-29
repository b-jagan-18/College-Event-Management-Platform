from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.auth.roles import require_roles
from app.database.database import get_db
from app.models.roles import UserRole
from app.models.user import User
from app.schemas.events import (
    EventCreate,
    EventResponse,
    PaginatedEventsResponse
)
from app.schemas.query import EventQueryParams
from app.services import event_service

router = APIRouter(
    prefix="/events",
    tags=["Events"]
)


@router.post("/", response_model=EventResponse)
def create_event(
    event: EventCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            UserRole.ORGANIZER,
            UserRole.ADMIN
        )
    )
):
    return event_service.create_event(
        db=db,
        event=event,
        current_user=current_user
    )


@router.get("/", response_model=PaginatedEventsResponse)
def get_all_events(
    filters: EventQueryParams = Depends(),
    db: Session = Depends(get_db)
):
    return event_service.get_all_events(
        db=db,
        filters=filters
    )


@router.get("/{event_id}", response_model=EventResponse)
def get_event(
    event_id: int,
    db: Session = Depends(get_db)
):
    return event_service.get_event(
        db=db,
        event_id=event_id
    )


@router.put("/{event_id}", response_model=EventResponse)
def update_event(
    event_id: int,
    updated_event: EventCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            UserRole.ORGANIZER,
            UserRole.ADMIN
        )
    )
):
    return event_service.update_event(
        db=db,
        event_id=event_id,
        updated_event=updated_event,
        current_user=current_user
    )


@router.delete("/{event_id}")
def delete_event(
    event_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            UserRole.ORGANIZER,
            UserRole.ADMIN
        )
    )
):
    return event_service.delete_event(
        db=db,
        event_id=event_id,
        current_user=current_user
    )