from pydantic import BaseModel, ConfigDict

from app.models.roles import UserRole


class UserRoleUpdate(BaseModel):
    role: UserRole


class AdminUserResponse(BaseModel):
    id: int
    name: str
    email: str
    role: UserRole

    model_config = ConfigDict(from_attributes=True)


class AdminStatistics(BaseModel):
    total_users: int
    students: int
    organizers: int
    admins: int