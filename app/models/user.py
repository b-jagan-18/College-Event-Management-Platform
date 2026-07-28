from sqlalchemy import Column, Integer, String
from sqlalchemy.orm import relationship

from app.database.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False)
    hashed_password = Column(String, nullable=False)

    events = relationship(
        "Event",
        back_populates="organizer"
    )

    registrations = relationship(
        "Registration",
        back_populates="user",
        cascade="all, delete-orphan"
    )