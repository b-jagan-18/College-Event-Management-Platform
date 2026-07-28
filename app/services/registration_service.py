from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.event import Event
from app.models.registration import Registration
from app.models.user import User


def register_for_event(
    db: Session,
    event_id: int,
    current_user: User
):
    # Check if event exists
    event = db.query(Event).filter(Event.id == event_id).first()

    if event is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )

    # Check if user already registered
    existing_registration = (
        db.query(Registration)
        .filter(
            Registration.user_id == current_user.id,
            Registration.event_id == event_id
        )
        .first()
    )

    if existing_registration:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="You are already registered for this event."
        )

    # Check event capacity
    registered_count = (
        db.query(Registration)
        .filter(Registration.event_id == event_id)
        .count()
    )

    if registered_count >= event.capacity:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Event is full."
        )

    registration = Registration(
        user_id=current_user.id,
        event_id=event_id
    )

    db.add(registration)
    db.commit()
    db.refresh(registration)

    return registration


def cancel_registration(
    db: Session,
    event_id: int,
    current_user: User
):
    # Check if event exists
    event = db.query(Event).filter(Event.id == event_id).first()

    if event is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )

    # Check if user is registered
    registration = (
        db.query(Registration)
        .filter(
            Registration.user_id == current_user.id,
            Registration.event_id == event_id
        )
        .first()
    )

    if registration is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="You are not registered for this event."
        )

    db.delete(registration)
    db.commit()

    return {
        "message": "Registration cancelled successfully."
    }


def get_my_registrations(
    db: Session,
    current_user: User
):
    events = (
        db.query(Event)
        .join(Registration)
        .filter(Registration.user_id == current_user.id)
        .all()
    )

    return events


def get_event_participants(
    db: Session,
    event_id: int,
    current_user: User
):
    # Check if event exists
    event = db.query(Event).filter(Event.id == event_id).first()

    if event is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )

    # Only organizer can view participants
    if event.organizer_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to view participants for this event."
        )

    participants = (
        db.query(User)
        .join(Registration)
        .filter(Registration.event_id == event_id)
        .all()
    )

    return participants