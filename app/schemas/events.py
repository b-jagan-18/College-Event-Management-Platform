from datetime import date, datetime, time

from pydantic import BaseModel, Field, ConfigDict


class EventCreate(BaseModel):
    title: str = Field(..., min_length=3, max_length=100)
    description: str = Field(..., min_length=10, max_length=1000)
    venue: str = Field(..., min_length=2, max_length=100)
    date: date
    time: time
    capacity: int = Field(..., gt=0)
    category: str = Field(..., min_length=3, max_length=50)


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

    model_config = ConfigDict(from_attributes=True)


class PaginatedEventsResponse(BaseModel):
    total: int
    page: int
    size: int
    total_pages: int
    has_next: bool
    has_previous: bool
    events: list[EventResponse]