from sqlalchemy import Column, Enum, Integer, String
from sqlalchemy.orm import relationship

from app.database.database import Base
from app.models.roles import UserRole


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String, nullable=False)

    email = Column(
        String,
        unique=True,
        nullable=False,
        index=True
    )

    hashed_password = Column(
        String,
        nullable=False
    )

    role = Column(
        Enum(UserRole),
        nullable=False,
        default=UserRole.STUDENT
    )

    events = relationship(
        "Event",
        back_populates="organizer"
    )

    registrations = relationship(
        "Registration",
        back_populates="user",
        cascade="all, delete-orphan"
    )