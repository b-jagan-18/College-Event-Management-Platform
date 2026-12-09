import csv
import os
import re

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.event import Event
from app.models.registration import Registration
from app.models.roles import UserRole
from app.models.user import User


class ExportService:

    EXPORT_FOLDER = "uploads/exports"

    @staticmethod
    def export_participants(
        db: Session,
        event_id: int,
        current_user: User
    ):

        # --------------------------------------------------
        # Event Exists
        # --------------------------------------------------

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

        # --------------------------------------------------
        # Authorization
        # --------------------------------------------------

        if (
            current_user.role != UserRole.ADMIN
            and event.organizer_id != current_user.id
        ):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not authorized."
            )

        # --------------------------------------------------
        # Create Export Folder
        # --------------------------------------------------

        os.makedirs(
            ExportService.EXPORT_FOLDER,
            exist_ok=True
        )

        # --------------------------------------------------
        # Safe Filename
        # --------------------------------------------------

        safe_title = re.sub(
            r'[^A-Za-z0-9_-]',
            "_",
            event.title
        )

        file_path = os.path.join(
            ExportService.EXPORT_FOLDER,
            f"event_{event.id}_{safe_title}_participants.csv"
        )

        # --------------------------------------------------
        # Fetch Registrations
        # --------------------------------------------------

        registrations = (
            db.query(Registration)
            .filter(
                Registration.event_id == event_id
            )
            .order_by(
                Registration.registered_at.asc()
            )
            .all()
        )

        # --------------------------------------------------
        # Generate CSV
        # --------------------------------------------------

        with open(
            file_path,
            "w",
            newline="",
            encoding="utf-8"
        ) as file:

            writer = csv.writer(file)

            writer.writerow([
                "Name",
                "Email",
                "Ticket ID",
                "Checked In",
                "Registered At"
            ])

            for registration in registrations:

                writer.writerow([
                    registration.user.name,
                    registration.user.email,
                    registration.ticket_id,
                    "Yes" if registration.checked_in else "No",
                    registration.registered_at.strftime(
                        "%d-%m-%Y %I:%M %p"
                    ) if registration.registered_at else ""
                ])

        return file_path