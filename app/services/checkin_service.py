from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.event import Event
from app.models.registration import Registration
from app.models.roles import UserRole
from app.models.user import User


# ======================================================
# Check-In
# ======================================================

def check_in(
    db: Session,
    ticket_id: str,
    current_user: User
):
    registration = (
        db.query(Registration)
        .filter(
            Registration.ticket_id == ticket_id
        )
        .first()
    )

    if registration is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Invalid ticket."
        )

    # Organizer or Admin only
    if (
        current_user.role != UserRole.ADMIN
        and registration.event.organizer_id != current_user.id
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to check in participants for this event."
        )

    if registration.checked_in:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Participant has already checked in."
        )

    registration.checked_in = True

    db.commit()
    db.refresh(registration)

    return registration


# ======================================================
# Check-In History
# ======================================================

def get_checkin_history(
    db: Session,
    current_user: User
):
    query = (
        db.query(Registration)
        .join(Event)
        .filter(
            Registration.checked_in == True
        )
    )

    if current_user.role != UserRole.ADMIN:
        query = query.filter(
            Event.organizer_id == current_user.id
        )

    return query.order_by(
        Registration.updated_at.desc()
    ).all()