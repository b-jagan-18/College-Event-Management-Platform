from sqlalchemy import Column, Integer, String, Date, Time, ForeignKey
from app.database.database import Base
from sqlalchemy import Column, Integer, String, Date, Time, DateTime, ForeignKey
from sqlalchemy.sql import func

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

    organizer_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )
    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )