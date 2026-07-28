from datetime import date
from typing import Literal

from pydantic import BaseModel, Field


class EventQueryParams(BaseModel):
    title: str | None = None
    category: str | None = None
    venue: str | None = None
    event_date: date | None = None

    page: int = Field(default=1, ge=1)
    size: int = Field(default=10, ge=1, le=100)

    sort_by: Literal[
        "date",
        "capacity",
        "title",
        "created_at"
    ] = "date"

    order: Literal[
        "asc",
        "desc"
    ] = "asc"