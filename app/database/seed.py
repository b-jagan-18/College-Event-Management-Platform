from sqlalchemy.orm import Session

from app.auth.hashing import hash_password
from app.core.config import settings
from app.core.logger import logger
from app.models.roles import UserRole
from app.models.user import User


def seed_admin(db: Session) -> None:
    """
    Create the default admin user (from ADMIN_EMAIL / ADMIN_PASSWORD)
    if no admin exists yet.
    """

    existing_admin = (
        db.query(User)
        .filter(User.role == UserRole.ADMIN)
        .first()
    )

    if existing_admin:
        return

    admin = User(
        name="System Administrator",
        email=settings.ADMIN_EMAIL,
        hashed_password=hash_password(settings.ADMIN_PASSWORD),
        role=UserRole.ADMIN,
    )

    db.add(admin)
    db.commit()

    logger.info(
        "Default admin created (%s). Change ADMIN_PASSWORD for any shared deployment.",
        settings.ADMIN_EMAIL,
    )
