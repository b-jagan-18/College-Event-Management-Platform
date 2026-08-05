from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    ForeignKey,
    Integer,
    String,
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database.database import Base


class Registration(Base):
    __tablename__ = "registrations"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    # ==========================
    # Foreign Keys
    # ==========================

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    event_id = Column(
        Integer,
        ForeignKey("events.id"),
        nullable=False
    )

    # ==========================
    # Ticket Information
    # ==========================

    ticket_id = Column(
        String,
        unique=True,
        nullable=True,
        index=True
    )

    qr_code_path = Column(
        String,
        nullable=True
    )

    pdf_ticket_path = Column(
    String,
    nullable=True
    )

    # ==========================
    # Registration Status
    # ==========================

    status = Column(
        String,
        default="Registered",
        nullable=False
    )

    checked_in = Column(
        Boolean,
        default=False,
        nullable=False
    )

    # ==========================
    # Timestamps
    # ==========================

    registered_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )

    # ==========================
    # Relationships
    # ==========================

    user = relationship(
        "User",
        back_populates="registrations"
    )

    event = relationship(
        "Event",
        back_populates="registrations"
    )