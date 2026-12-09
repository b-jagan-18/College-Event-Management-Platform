from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth.roles import require_roles
from app.database.database import get_db

from app.models.roles import UserRole
from app.models.user import User

from app.schemas.checkin import CheckInHistoryItem, CheckInResponse

from app.services import checkin_service

router = APIRouter(
    prefix="/checkin",
    tags=["Check-In"]
)


# ======================================================
# Check-In Participant
# ======================================================

@router.post(
    "/{ticket_id}",
    response_model=CheckInResponse
)
def checkin(
    ticket_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            UserRole.ORGANIZER,
            UserRole.ADMIN
        )
    )
):
    registration = checkin_service.check_in(
        db=db,
        ticket_id=ticket_id,
        current_user=current_user
    )

    return {
        "message": "Check-in successful.",
        "participant": registration.user.name,
        "event": registration.event.title,
        "ticket_id": registration.ticket_id,
        "checked_in": registration.checked_in,
        "checked_in_at": registration.updated_at
    }


# ======================================================
# Check-In History
# ======================================================

@router.get(
    "/history",
    response_model=list[CheckInHistoryItem]
)
def history(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            UserRole.ORGANIZER,
            UserRole.ADMIN
        )
    )
):
    return checkin_service.get_checkin_history(
        db=db,
        current_user=current_user
    )