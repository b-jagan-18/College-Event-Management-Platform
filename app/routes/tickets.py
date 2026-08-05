from fastapi import APIRouter, Depends
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.database.database import get_db
from app.models.user import User
from app.schemas.ticket import TicketResponse
from app.services import ticket_service

router = APIRouter(
    prefix="/tickets",
    tags=["Tickets"]
)


@router.get(
    "/{ticket_id}",
    response_model=TicketResponse
)
def get_ticket(
    ticket_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return ticket_service.get_ticket(
        db=db,
        ticket_id=ticket_id,
        current_user=current_user
    )


@router.get("/{ticket_id}/download")
def download_ticket(
    ticket_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    pdf_path = ticket_service.download_ticket(
        db=db,
        ticket_id=ticket_id,
        current_user=current_user
    )

    return FileResponse(
        path=pdf_path,
        media_type="application/pdf",
        filename=f"{ticket_id}.pdf"
    )