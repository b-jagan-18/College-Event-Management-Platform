from datetime import datetime, date, time
from pydantic import BaseModel, ConfigDict

class RegistrationResponse(BaseModel):
    id: int
    user_id: int
    event_id: int
    status: str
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