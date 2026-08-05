from datetime import datetime

from pydantic import BaseModel, ConfigDict


class TicketResponse(BaseModel):
    ticket_id: str
    status: str
    checked_in: bool

    event_id: int
    user_id: int

    qr_code_path: str | None
    pdf_ticket_path: str | None

    registered_at: datetime

    model_config = ConfigDict(from_attributes=True)