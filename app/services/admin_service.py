from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.user import User
from app.models.roles import UserRole


def get_all_users(db: Session):
    """
    Return all registered users.
    """
    return db.query(User).order_by(User.id).all()


def update_user_role(
    db: Session,
    user_id: int,
    role: UserRole,
    current_user: User | None = None
):
    """
    Update the role of a user. Admins cannot change their own role,
    so the platform can never be left without an admin by accident.
    """
    if current_user is not None and current_user.id == user_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot change your own role."
        )

    user = (
        db.query(User)
        .filter(User.id == user_id)
        .first()
    )

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found."
        )

    user.role = role

    db.commit()
    db.refresh(user)

    return user


def get_admin_statistics(db: Session):
    """
    Return platform statistics.
    """
    total_users = db.query(User).count()

    students = (
        db.query(User)
        .filter(User.role == UserRole.STUDENT)
        .count()
    )

    organizers = (
        db.query(User)
        .filter(User.role == UserRole.ORGANIZER)
        .count()
    )

    admins = (
        db.query(User)
        .filter(User.role == UserRole.ADMIN)
        .count()
    )

    return {
        "total_users": total_users,
        "students": students,
        "organizers": organizers,
        "admins": admins
    }