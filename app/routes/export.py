from fastapi import APIRouter, Depends
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.auth.roles import require_roles
from app.database.database import get_db
from app.models.roles import UserRole
from app.models.user import User

from app.services.export_service import ExportService

router = APIRouter(
    prefix="/export",
    tags=["Export"]
)


# ======================================================
# Export Participants
# ======================================================

@router.get("/event/{event_id}")
def export_participants(
    event_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            UserRole.ORGANIZER,
            UserRole.ADMIN
        )
    )
):

    file_path = ExportService.export_participants(
        db=db,
        event_id=event_id,
        current_user=current_user
    )

    return FileResponse(
        path=file_path,
        media_type="text/csv",
        filename="participants.csv"
    )