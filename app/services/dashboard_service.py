from datetime import date

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.event import Event
from app.models.registration import Registration
from app.models.roles import UserRole
from app.models.user import User


# =====================================================
# Dashboard Overview
# =====================================================

def get_dashboard_overview(
    db: Session,
    current_user: User
):

    # -------------------------------
    # ADMIN DASHBOARD
    # -------------------------------

    if current_user.role == UserRole.ADMIN:

        total_events = db.query(Event).count()

        upcoming_events = (
            db.query(Event)
            .filter(Event.date >= date.today())
            .count()
        )

        completed_events = (
            db.query(Event)
            .filter(Event.date < date.today())
            .count()
        )

        total_registrations = (
            db.query(Registration)
            .count()
        )

        events = db.query(Event).all()

    # -------------------------------
    # ORGANIZER DASHBOARD
    # -------------------------------

    else:

        total_events = (
            db.query(Event)
            .filter(Event.organizer_id == current_user.id)
            .count()
        )

        upcoming_events = (
            db.query(Event)
            .filter(
                Event.organizer_id == current_user.id,
                Event.date >= date.today()
            )
            .count()
        )

        completed_events = (
            db.query(Event)
            .filter(
                Event.organizer_id == current_user.id,
                Event.date < date.today()
            )
            .count()
        )

        total_registrations = (
            db.query(Registration)
            .join(Event)
            .filter(
                Event.organizer_id == current_user.id
            )
            .count()
        )

        events = (
            db.query(Event)
            .filter(Event.organizer_id == current_user.id)
            .all()
        )

    total_fill_rate = 0

    for event in events:

        registrations = (
            db.query(Registration)
            .filter(
                Registration.event_id == event.id
            )
            .count()
        )

        if event.capacity > 0:
            total_fill_rate += (
                registrations / event.capacity
            ) * 100

    average_fill_rate = (
        round(total_fill_rate / len(events), 2)
        if events
        else 0
    )

    return {
        "total_events": total_events,
        "upcoming_events": upcoming_events,
        "completed_events": completed_events,
        "total_registrations": total_registrations,
        "average_fill_rate": average_fill_rate
    }


# =====================================================
# My Events
# =====================================================

def get_my_events(
    db: Session,
    current_user: User
):

    if current_user.role == UserRole.ADMIN:
        events = db.query(Event).all()
    else:
        events = (
            db.query(Event)
            .filter(
                Event.organizer_id == current_user.id
            )
            .all()
        )

    response = []

    for event in events:

        participants = (
            db.query(Registration)
            .filter(
                Registration.event_id == event.id
            )
            .count()
        )

        checked_in = (
            db.query(Registration)
            .filter(
                Registration.event_id == event.id,
                Registration.checked_in == True
            )
            .count()
        )

        occupancy = (
            round(
                participants / event.capacity * 100,
                2
            )
            if event.capacity
            else 0
        )

        response.append(
            {
                "id": event.id,
                "title": event.title,
                "participants": participants,
                "checked_in": checked_in,
                "capacity": event.capacity,
                "occupancy": occupancy
            }
        )

    return response


# =====================================================
# Event Details
# =====================================================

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
            detail="Event not found."
        )

    if (
        current_user.role != UserRole.ADMIN
        and event.organizer_id != current_user.id
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to view this event."
        )

    participants = (
        db.query(Registration)
        .filter(
            Registration.event_id == event.id
        )
        .count()
    )

    checked_in = (
        db.query(Registration)
        .filter(
            Registration.event_id == event.id,
            Registration.checked_in == True
        )
        .count()
    )

    remaining = max(
        event.capacity - participants,
        0
    )

    occupancy = (
        round(
            participants / event.capacity * 100,
            2
        )
        if event.capacity
        else 0
    )

    return {
        "id": event.id,
        "title": event.title,
        "participants": participants,
        "checked_in": checked_in,
        "capacity": event.capacity,
        "remaining_seats": remaining,
        "occupancy": occupancy
    }