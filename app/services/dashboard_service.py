from datetime import date

from fastapi import HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.event import Event
from app.models.registration import Registration
from app.models.user import User


def get_dashboard_overview(
    db: Session,
    current_user: User
):
    # Total events created by organizer
    total_events = (
        db.query(Event)
        .filter(Event.organizer_id == current_user.id)
        .count()
    )

    # Upcoming events
    upcoming_events = (
        db.query(Event)
        .filter(
            Event.organizer_id == current_user.id,
            Event.date >= date.today()
        )
        .count()
    )

    # Completed events
    completed_events = (
        db.query(Event)
        .filter(
            Event.organizer_id == current_user.id,
            Event.date < date.today()
        )
        .count()
    )

    # Total registrations across all organizer events
    total_registrations = (
        db.query(Registration)
        .join(Event)
        .filter(Event.organizer_id == current_user.id)
        .count()
    )

    # Calculate average fill rate
    events = (
        db.query(Event)
        .filter(Event.organizer_id == current_user.id)
        .all()
    )

    total_fill_rate = 0

    for event in events:
        participants = (
            db.query(Registration)
            .filter(Registration.event_id == event.id)
            .count()
        )

        if event.capacity > 0:
            total_fill_rate += (participants / event.capacity) * 100

    average_fill_rate = (
        round(total_fill_rate / total_events, 2)
        if total_events > 0
        else 0
    )

    return {
        "total_events": total_events,
        "upcoming_events": upcoming_events,
        "completed_events": completed_events,
        "total_registrations": total_registrations,
        "average_fill_rate": average_fill_rate
    }


def get_my_events(
    db: Session,
    current_user: User
):
    events = (
        db.query(Event)
        .filter(Event.organizer_id == current_user.id)
        .all()
    )

    response = []

    for event in events:
        participants = (
            db.query(Registration)
            .filter(Registration.event_id == event.id)
            .count()
        )

        occupancy = (
            round((participants / event.capacity) * 100, 2)
            if event.capacity > 0
            else 0
        )

        response.append(
            {
                "id": event.id,
                "title": event.title,
                "participants": participants,
                "capacity": event.capacity,
                "occupancy": occupancy
            }
        )

    return response


def get_event_details(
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

    if event.organizer_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to view this event."
        )

    participants = (
        db.query(Registration)
        .filter(Registration.event_id == event.id)
        .count()
    )

    remaining = event.capacity - participants

    occupancy = (
        round((participants / event.capacity) * 100, 2)
        if event.capacity > 0
        else 0
    )

    return {
        "id": event.id,
        "title": event.title,
        "participants": participants,
        "capacity": event.capacity,
        "remaining_seats": remaining,
        "occupancy": occupancy
    }