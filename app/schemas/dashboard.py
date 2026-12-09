from pydantic import BaseModel


# =====================================================
# Dashboard Overview
# =====================================================

class DashboardSummary(BaseModel):
    total_events: int
    upcoming_events: int
    completed_events: int
    total_registrations: int
    average_fill_rate: float


# =====================================================
# Event Analytics
# =====================================================

class EventAnalytics(BaseModel):
    id: int
    title: str
    participants: int
    checked_in: int
    capacity: int
    occupancy: float


# =====================================================
# Event Details
# =====================================================

class EventAnalyticsDetails(BaseModel):
    id: int
    title: str
    participants: int
    checked_in: int
    capacity: int
    remaining_seats: int
    occupancy: float