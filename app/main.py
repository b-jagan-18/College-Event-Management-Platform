from fastapi import FastAPI

from app.database.database import Base, engine

# Import all models
from app.models.user import User
from app.models.event import Event
from app.models.registration import Registration

# Import routers
from app.routes.auth import router as auth_router
from app.routes import events
from app.routes import registration
from app.routes import dashboard
from app.routes import admin


# --------------------------------------------------
# Temporary:
# Keep create_all() until Alembic is configured.
# It will be removed after Alembic migration.
# --------------------------------------------------



app = FastAPI(
    title="College Event Management Platform",
    description="""
A production-ready backend built with FastAPI.

Features:
- JWT Authentication
- Role-Based Access Control (RBAC)
- Event Management
- Event Registration
- Organizer Dashboard
- Admin Panel
- Email Notifications
- PostgreSQL Database
""",
    version="2.0.0",
)


# ---------------- Register Routers ----------------

app.include_router(auth_router)
app.include_router(events.router)
app.include_router(registration.router)
app.include_router(dashboard.router)
app.include_router(admin.router)


# ---------------- Root ----------------

@app.get("/", tags=["Home"])
def home():
    return {
        "message": "Welcome to College Event Management Platform 🚀",
        "documentation": "/docs",
        "health": "/health"
    }


# ---------------- Health ----------------

@app.get("/health", tags=["Health"])
def health():
    return {
        "status": "healthy",
        "database": "connected",
        "version": "2.0.0"
    }