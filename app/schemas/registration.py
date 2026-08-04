from datetime import datetime, date, time

from pydantic import BaseModel, ConfigDict


class RegistrationResponse(BaseModel):
    id: int
    user_id: int
    event_id: int

    ticket_id: str | None
    qr_code_path: str | None

    status: str
    checked_in: bool

    registered_at: datetime

    model_config = ConfigDict(from_attributes=True)


class MyRegisteredEvent(BaseModel):
    id: int
    title: str
    description: str
    venue: str
    date: date
    time: time
    capacity: int
    category: str

    model_config = ConfigDict(from_attributes=True)


class ParticipantResponse(BaseModel):
    id: int
    name: str
    email: str

    model_config = ConfigDict(from_attributes=True)