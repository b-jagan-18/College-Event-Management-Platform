from datetime import date, time, datetime
from pydantic import BaseModel


class EventCreate(BaseModel):
    title: str
    description: str
    venue: str
    date: date
    time: time
    capacity: int
    category: str


class EventResponse(BaseModel):
    id: int
    title: str
    description: str
    venue: str
    date: date
    time: time
    capacity: int
    category: str
    organizer_id: int
    created_at: datetime

    class Config:
        from_attributes = True