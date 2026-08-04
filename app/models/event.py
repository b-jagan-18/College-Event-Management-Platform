from sqlalchemy import (
    Boolean,
    Column,
    Date,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Time,
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database.database import Base


class Event(Base):
    __tablename__ = "events"

    id = Column(Integer, primary_key=True, index=True)

    title = Column(String, nullable=False)
    description = Column(String, nullable=False)
    venue = Column(String, nullable=False)

    date = Column(Date, nullable=False)
    time = Column(Time, nullable=False)

    capacity = Column(Integer, nullable=False)
    category = Column(String, nullable=False)

    # =============================
    # New Fields
    # =============================

    poster_url = Column(String, nullable=True)

    registration_deadline = Column(
        Date,
        nullable=True
    )

    is_active = Column(
        Boolean,
        default=True,
        nullable=False
    )

    organizer_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )

    organizer = relationship(
        "User",
        back_populates="events"
    )

    registrations = relationship(
        "Registration",
        back_populates="event",
        cascade="all, delete-orphan"
    )