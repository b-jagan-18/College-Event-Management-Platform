import os
import secrets

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.registration import Registration
from app.models.roles import UserRole
from app.models.user import User


class TicketService:

    @staticmethod
    def generate_ticket_id() -> str:
        """
        Generate a unique ticket ID.
        Example:
        IITH-8F7A91BC
        """
        return "IITH-" + secrets.token_hex(4).upper()

    @staticmethod
    def get_ticket(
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
                detail="Ticket not found."
            )

        event = registration.event

        # Student, Organizer of the event or Admin
        if (
            current_user.role != UserRole.ADMIN
            and registration.user_id != current_user.id
            and event.organizer_id != current_user.id
        ):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not authorized."
            )

        return registration

    @staticmethod
    def download_ticket(
        db: Session,
        ticket_id: str,
        current_user: User
    ):
        registration = TicketService.get_ticket(
            db,
            ticket_id,
            current_user
        )

        if (
            registration.pdf_ticket_path is None
            or not os.path.exists(
                registration.pdf_ticket_path
            )
        ):
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="PDF ticket not found."
            )

        return registration.pdf_ticket_path

# Module-level helpers used by app/routes/tickets.py
get_ticket = TicketService.get_ticket
download_ticket = TicketService.download_ticket
