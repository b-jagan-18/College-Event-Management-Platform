from datetime import datetime

from pydantic import BaseModel


class CheckInResponse(BaseModel):
    message: str
    participant: str
    event: str
    ticket_id: str
    checked_in: bool
    checked_in_at: datetime | None = None


class CheckInHistoryItem(BaseModel):
    ticket_id: str
    participant: str
    email: str
    event_id: int
    event: str
    checked_in_at: datetime | None = None
