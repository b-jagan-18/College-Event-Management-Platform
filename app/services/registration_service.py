from datetime import date

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.event import Event
from app.models.registration import Registration
from app.models.user import User

from app.services.ticket_service import TicketService
from app.services.qr_service import QRService
from app.services.pdf_service import PDFService
from app.services.notification_service import NotificationService


# ==========================================================
# Register for Event
# ==========================================================

def register_for_event(
    db: Session,
    event_id: int,
    current_user: User
):
    # ------------------------------------------------------
    # Check Event Exists
    # ------------------------------------------------------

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

    # ------------------------------------------------------
    # Event Active
    # ------------------------------------------------------

    if not event.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This event is not accepting registrations."
        )

    # ------------------------------------------------------
    # Registration Deadline
    # ------------------------------------------------------

    if (
        event.registration_deadline
        and date.today() > event.registration_deadline
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Registration deadline has passed."
        )

    # ------------------------------------------------------
    # Duplicate Registration
    # ------------------------------------------------------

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

    # ------------------------------------------------------
    # Capacity Check
    # ------------------------------------------------------

    registered_count = (
        db.query(Registration)
        .filter(
            Registration.event_id == event_id
        )
        .count()
    )

    if registered_count >= event.capacity:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Event is full."
        )

    # ------------------------------------------------------
    # Generate Ticket
    # ------------------------------------------------------

    ticket_id = TicketService.generate_ticket_id()

    qr_path = QRService.generate_qr(ticket_id)

    # ------------------------------------------------------
    # Create Registration
    # ------------------------------------------------------

    registration = Registration(
        user_id=current_user.id,
        event_id=event_id,
        ticket_id=ticket_id,
        qr_code_path=qr_path,
    )

    db.add(registration)

    # Flush to generate registration ID
    db.flush()

    # ------------------------------------------------------
    # Generate PDF Ticket
    # ------------------------------------------------------

    pdf_path = PDFService.generate_ticket(
        registration=registration,
        event=event,
        user=current_user
    )

    registration.pdf_ticket_path = pdf_path
    
    NotificationService.send_ticket_email(
    recipient=current_user.email,
    name=current_user.name,
    event_name=event.title,
    pdf_path=pdf_path
    )

    # ------------------------------------------------------
    # Save
    # ------------------------------------------------------

    db.commit()

    db.refresh(registration)

    return registration


# ==========================================================
# Cancel Registration
# ==========================================================

def cancel_registration(
    db: Session,
    event_id: int,
    current_user: User
):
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


# ==========================================================
# My Registrations
# ==========================================================

def get_my_registrations(
    db: Session,
    current_user: User
):
    events = (
        db.query(Event)
        .join(Registration)
        .filter(
            Registration.user_id == current_user.id
        )
        .all()
    )

    return events


# ==========================================================
# Event Participants
# ==========================================================

def get_event_participants(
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

    if event.organizer_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to view participants for this event."
        )

    participants = (
        db.query(User)
        .join(Registration)
        .filter(
            Registration.event_id == event_id
        )
        .all()
    )

    return participants