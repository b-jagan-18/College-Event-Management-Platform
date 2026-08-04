from sqlalchemy.orm import Session

from app.auth.hashing import hash_password
from app.models.roles import UserRole
from app.models.user import User


def seed_admin(db: Session):
    """
    Create a default admin user if one doesn't already exist.
    """

    existing_admin = (
        db.query(User)
        .filter(User.role == UserRole.ADMIN)
        .first()
    )

    if existing_admin:
        print("✅ Admin already exists.")
        return

    admin = User(
        name="System Administrator",
        email="admin@college.com",
        hashed_password=hash_password("Admin@123"),
        role=UserRole.ADMIN,
    )

    db.add(admin)
    db.commit()

    print("=" * 60)
    print("🚀 DEFAULT ADMIN CREATED")
    print("Email    : admin@college.com")
    print("Password : Admin@123")
    print("=" * 60)