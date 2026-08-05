from pydantic import BaseModel


class CheckInResponse(BaseModel):
    message: str
    participant: str
    ticket_id: str
    checked_in: bool