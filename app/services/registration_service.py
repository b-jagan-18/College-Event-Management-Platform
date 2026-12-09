from datetime import date

from fastapi import BackgroundTasks, HTTPException, status
from sqlalchemy.orm import Session

from app.models.event import Event
from app.models.registration import Registration
from app.models.roles import UserRole
from app.models.user import User

from app.services.ticket_service import TicketService
from app.services.qr_service import QRService
from app.services.pdf_service import PDFService
from app.services.notification_service import NotificationService
from app.services.storage_service import StorageService


# ==========================================================
# Register for Event
# ==========================================================

def register_for_event(
    db: Session,
    event_id: int,
    current_user: User,
    background_tasks: BackgroundTasks | None = None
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
    # Event Not Over
    # ------------------------------------------------------

    if event.date < date.today():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This event has already taken place."
        )

    # ------------------------------------------------------
    # Organizer Cannot Register
    # ------------------------------------------------------

    if event.organizer_id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Organizers cannot register for their own events."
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
    # Generate Ticket ID
    # ------------------------------------------------------

    ticket_id = TicketService.generate_ticket_id()

    # ------------------------------------------------------
    # Generate QR
    # ------------------------------------------------------

    qr_path = QRService.generate_qr(
        ticket_id
    )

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

    # ------------------------------------------------------
    # Save
    # ------------------------------------------------------

    db.commit()

    db.refresh(registration)

    # ------------------------------------------------------
    # Send Ticket Email (after the response, never blocks it)
    # ------------------------------------------------------

    email_kwargs = dict(
        recipient=current_user.email,
        name=current_user.name,
        event_name=event.title,
        pdf_path=pdf_path
    )

    if background_tasks is not None:
        background_tasks.add_task(
            NotificationService.send_ticket_email,
            **email_kwargs
        )
    else:
        NotificationService.send_ticket_email(**email_kwargs)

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

    # ------------------------------------------------------
    # Delete QR Code
    # ------------------------------------------------------

    if registration.qr_code_path:

        StorageService.delete_file(
            registration.qr_code_path
        )

    # ------------------------------------------------------
    # Delete PDF Ticket
    # ------------------------------------------------------

    if registration.pdf_ticket_path:

        StorageService.delete_file(
            registration.pdf_ticket_path
        )

    # ------------------------------------------------------
    # Delete Registration
    # ------------------------------------------------------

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
    registrations = (
        db.query(Registration)
        .join(Event)
        .filter(
            Registration.user_id == current_user.id
        )
        .order_by(
            Registration.registered_at.desc()
        )
        .all()
    )

    response = []

    for registration in registrations:

        event = registration.event

        response.append(
            {
                "registration_id": registration.id,

                "event_id": event.id,

                "title": event.title,
                "description": event.description,
                "venue": event.venue,

                "date": event.date,
                "time": event.time,

                "capacity": event.capacity,
                "category": event.category,

                "ticket_id": registration.ticket_id,
                "qr_code_path": registration.qr_code_path,
                "pdf_ticket_path": registration.pdf_ticket_path,

                "status": registration.status,
                "checked_in": registration.checked_in,

                "registered_at": registration.registered_at,
            }
        )

    return response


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

    # ------------------------------------------------------
    # Organizer OR Admin
    # ------------------------------------------------------

    if (
        current_user.role != UserRole.ADMIN
        and event.organizer_id != current_user.id
    ):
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