from math import ceil

from fastapi import HTTPException, UploadFile, status
from sqlalchemy import asc, desc
from sqlalchemy.orm import Session

from app.models.event import Event
from app.models.roles import UserRole
from app.models.user import User
from app.schemas.events import EventCreate, EventUpdate
from app.schemas.query import EventQueryParams
from app.services.storage_service import StorageService


# ==========================================================
# Create Event
# ==========================================================

def create_event(
    db: Session,
    event: EventCreate,
    current_user: User
):
    new_event = Event(
        title=event.title,
        description=event.description,
        venue=event.venue,
        date=event.date,
        time=event.time,
        capacity=event.capacity,
        category=event.category,
        registration_deadline=event.registration_deadline,
        organizer_id=current_user.id
    )

    db.add(new_event)
    db.commit()
    db.refresh(new_event)

    return new_event


# ==========================================================
# Upload Event Poster
# ==========================================================

async def upload_event_poster(
    db: Session,
    event_id: int,
    poster: UploadFile,
    current_user: User
):
    event = (
        db.query(Event)
        .filter(Event.id == event_id)
        .first()
    )

    if event is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found."
        )

    # Organizer OR Admin
    if (
        current_user.role != UserRole.ADMIN
        and event.organizer_id != current_user.id
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to upload a poster for this event."
        )

    if event.poster_url:
        StorageService.delete_file(event.poster_url)

    poster_path = await StorageService.save_image(
        poster,
        "posters"
    )

    event.poster_url = poster_path

    db.commit()
    db.refresh(event)

    return event


# ==========================================================
# Get All Events
# ==========================================================

def get_all_events(
    db: Session,
    filters: EventQueryParams
):
    query = db.query(Event)

    query = query.filter(Event.is_active == True)

    if filters.title:
        query = query.filter(
            Event.title.ilike(f"%{filters.title}%")
        )

    if filters.category:
        query = query.filter(
            Event.category == filters.category
        )

    if filters.venue:
        query = query.filter(
            Event.venue.ilike(f"%{filters.venue}%")
        )

    if filters.event_date:
        query = query.filter(
            Event.date == filters.event_date
        )

    total = query.count()

    # Safe sorting
    allowed_sort_columns = {
        "date": Event.date,
        "title": Event.title,
        "capacity": Event.capacity,
        "created_at": Event.created_at,
        "category": Event.category,
        "venue": Event.venue,
    }

    sort_column = allowed_sort_columns.get(
        filters.sort_by,
        Event.date
    )

    if filters.order == "asc":
        query = query.order_by(
            asc(sort_column)
        )
    else:
        query = query.order_by(
            desc(sort_column)
        )

    events = (
        query
        .offset((filters.page - 1) * filters.size)
        .limit(filters.size)
        .all()
    )

    total_pages = ceil(total / filters.size) if total else 1

    return {
        "total": total,
        "page": filters.page,
        "size": filters.size,
        "total_pages": total_pages,
        "has_next": filters.page < total_pages,
        "has_previous": filters.page > 1,
        "events": events,
    }


# ==========================================================
# Get Event
# ==========================================================

def get_event(
    db: Session,
    event_id: int
):
    event = (
        db.query(Event)
        .filter(Event.id == event_id)
        .first()
    )

    if event is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )

    return event


# ==========================================================
# Update Event
# ==========================================================

def update_event(
    db: Session,
    event_id: int,
    updated_event: EventUpdate,
    current_user: User
):
    event = (
        db.query(Event)
        .filter(Event.id == event_id)
        .first()
    )

    if event is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )

    # Organizer OR Admin
    if (
        current_user.role != UserRole.ADMIN
        and event.organizer_id != current_user.id
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to update this event."
        )

    update_data = updated_event.model_dump(
        exclude_unset=True
    )

    for key, value in update_data.items():
        setattr(event, key, value)

    db.commit()
    db.refresh(event)

    return event


# ==========================================================
# Delete Event
# ==========================================================

def delete_event(
    db: Session,
    event_id: int,
    current_user: User
):
    event = (
        db.query(Event)
        .filter(Event.id == event_id)
        .first()
    )

    if event is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )

    # Organizer OR Admin
    if (
        current_user.role != UserRole.ADMIN
        and event.organizer_id != current_user.id
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to delete this event."
        )

    if event.poster_url:
        StorageService.delete_file(event.poster_url)

    db.delete(event)
    db.commit()

    return {
        "message": "Event deleted successfully"
    }