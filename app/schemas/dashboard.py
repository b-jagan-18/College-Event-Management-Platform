from pydantic import BaseModel


class DashboardSummary(BaseModel):
    total_events: int
    upcoming_events: int
    completed_events: int
    total_registrations: int
    average_fill_rate: float


class EventAnalytics(BaseModel):
    id: int
    title: str
    participants: int
    capacity: int
    occupancy: float


class EventAnalyticsDetails(BaseModel):
    id: int
    title: str
    participants: int
    capacity: int
    remaining_seats: int
    occupancy: float