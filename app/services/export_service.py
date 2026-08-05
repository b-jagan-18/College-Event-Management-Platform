import csv
import os

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.event import Event
from app.models.registration import Registration
from app.models.user import User


class ExportService:

    EXPORT_FOLDER = "uploads/exports"

    @staticmethod
    def export_participants(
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
            current_user.role.name != "ADMIN"
            and event.organizer_id != current_user.id
        ):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not authorized."
            )

        os.makedirs(
            ExportService.EXPORT_FOLDER,
            exist_ok=True
        )

        file_path = os.path.join(
            ExportService.EXPORT_FOLDER,
            f"{event.title}_participants.csv"
        )

        registrations = (
            db.query(Registration)
            .filter(
                Registration.event_id == event_id
            )
            .all()
        )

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
                    registration.checked_in,
                    registration.registered_at
                ])

        return file_path