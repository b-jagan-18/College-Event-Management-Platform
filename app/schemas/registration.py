from datetime import date, datetime, time

from pydantic import BaseModel, ConfigDict


# ==========================================================
# Registration Response
# ==========================================================

class RegistrationResponse(BaseModel):
    id: int
    user_id: int
    event_id: int

    ticket_id: str | None
    qr_code_path: str | None
    pdf_ticket_path: str | None

    status: str
    checked_in: bool

    registered_at: datetime

    model_config = ConfigDict(
        from_attributes=True
    )


# ==========================================================
# My Registration
# ==========================================================

class MyRegisteredEvent(BaseModel):
    registration_id: int

    event_id: int

    title: str
    description: str
    venue: str

    date: date
    time: time

    capacity: int
    category: str

    ticket_id: str | None
    qr_code_path: str | None
    pdf_ticket_path: str | None

    status: str
    checked_in: bool

    registered_at: datetime


# ==========================================================
# Participant
# ==========================================================

class ParticipantResponse(BaseModel):
    id: int
    name: str
    email: str

    model_config = ConfigDict(
        from_attributes=True
    )