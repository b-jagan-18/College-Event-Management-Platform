from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.event import Event
from app.models.user import User
from app.schemas.events import EventCreate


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
        organizer_id=current_user.id
    )

    db.add(new_event)
    db.commit()
    db.refresh(new_event)

    return new_event


def get_all_events(
    db: Session
):
    return db.query(Event).all()


def get_event(
    db: Session,
    event_id: int
):
    event = db.query(Event).filter(Event.id == event_id).first()

    if event is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )

    return event


def update_event(
    db: Session,
    event_id: int,
    updated_event: EventCreate,
    current_user: User
):
    event = db.query(Event).filter(Event.id == event_id).first()

    if event is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )

    if event.organizer_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to update this event."
        )

    event.title = updated_event.title
    event.description = updated_event.description
    event.venue = updated_event.venue
    event.date = updated_event.date
    event.time = updated_event.time
    event.capacity = updated_event.capacity
    event.category = updated_event.category

    db.commit()
    db.refresh(event)

    return event


def delete_event(
    db: Session,
    event_id: int,
    current_user: User
):
    event = db.query(Event).filter(Event.id == event_id).first()

    if event is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )

    if event.organizer_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to delete this event."
        )

    db.delete(event)
    db.commit()

    return {
        "message": "Event deleted successfully"
    }