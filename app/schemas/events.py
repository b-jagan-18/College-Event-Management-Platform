from datetime import date, datetime, time
from datetime import date as date_type
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field, model_validator


# ==========================================================
# Create Event
# ==========================================================

class EventCreate(BaseModel):
    title: str = Field(..., min_length=3, max_length=100)
    description: str = Field(..., min_length=10, max_length=1000)
    venue: str = Field(..., min_length=2, max_length=100)

    date: date
    time: time

    capacity: int = Field(..., gt=0)

    category: str = Field(
        ...,
        min_length=3,
        max_length=50
    )

    registration_deadline: Optional[date] = None

    @model_validator(mode="after")
    def check_dates(self):
        if self.date < date_type.today():
            raise ValueError("Event date cannot be in the past.")

        if (
            self.registration_deadline
            and self.registration_deadline > self.date
        ):
            raise ValueError(
                "Registration deadline must be on or before the event date."
            )

        return self


# ==========================================================
# Update Event
# ==========================================================

class EventUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=3, max_length=100)
    description: Optional[str] = Field(None, min_length=10, max_length=1000)
    venue: Optional[str] = Field(None, min_length=2, max_length=100)

    date: Optional[date] = None
    time: Optional[time] = None

    capacity: Optional[int] = Field(None, gt=0)

    category: Optional[str] = Field(
        None,
        min_length=3,
        max_length=50
    )

    registration_deadline: Optional[date] = None

    is_active: Optional[bool] = None


# ==========================================================
# Event Response
# ==========================================================

class EventResponse(BaseModel):

    id: int

    title: str
    description: str
    venue: str

    date: date
    time: time

    capacity: int

    category: str

    poster_url: Optional[str]

    registration_deadline: Optional[date]

    is_active: bool

    organizer_id: int

    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(
        from_attributes=True
    )


# ==========================================================
# Pagination Response
# ==========================================================

class PaginatedEventsResponse(BaseModel):

    total: int

    page: int

    size: int

    total_pages: int

    has_next: bool

    has_previous: bool

    events: list[EventResponse]