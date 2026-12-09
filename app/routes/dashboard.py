from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth.roles import require_roles
from app.database.database import get_db

from app.models.roles import UserRole
from app.models.user import User

from app.schemas.dashboard import (
    DashboardSummary,
    EventAnalytics,
    EventAnalyticsDetails
)

from app.services import dashboard_service

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)


# =====================================================
# Dashboard Overview
# =====================================================

@router.get(
    "/overview",
    response_model=DashboardSummary
)
def get_dashboard_overview(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            UserRole.ORGANIZER,
            UserRole.ADMIN
        )
    )
):
    return dashboard_service.get_dashboard_overview(
        db=db,
        current_user=current_user
    )


# =====================================================
# My Events
# =====================================================

@router.get(
    "/my-events",
    response_model=list[EventAnalytics]
)
def get_my_events(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            UserRole.ORGANIZER,
            UserRole.ADMIN
        )
    )
):
    return dashboard_service.get_my_events(
        db=db,
        current_user=current_user
    )


# =====================================================
# Event Details
# =====================================================

@router.get(
    "/event/{event_id}",
    response_model=EventAnalyticsDetails
)
def get_event_details(
    event_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            UserRole.ORGANIZER,
            UserRole.ADMIN
        )
    )
):
    return dashboard_service.get_event_details(
        db=db,
        event_id=event_id,
        current_user=current_user
    )