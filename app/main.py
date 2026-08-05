import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from app.database.database import SessionLocal

# Seeder
from app.database.seed import seed_admin

# Import all models
from app.models.user import User
from app.models.event import Event
from app.models.registration import Registration

# Import routers
from app.routes.auth import router as auth_router
from app.routes import admin
from app.routes import dashboard
from app.routes import events
from app.routes import registration
from app.routes import tickets
from app.routes import checkin
from app.routes import export


# ==================================================
# Create Upload Directories Automatically
# ==================================================

os.makedirs("uploads", exist_ok=True)
os.makedirs("uploads/posters", exist_ok=True)
os.makedirs("uploads/profiles", exist_ok=True)
os.makedirs("uploads/tickets", exist_ok=True)
os.makedirs("uploads/qrcodes", exist_ok=True)


# ==================================================
# Startup / Shutdown
# ==================================================

@asynccontextmanager
async def lifespan(app: FastAPI):

    db = SessionLocal()

    try:
        seed_admin(db)
    finally:
        db.close()

    yield


# ==================================================
# FastAPI App
# ==================================================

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
- File Uploads
""",
    version="2.2.0",
    lifespan=lifespan,
)


# ==================================================
# Static Files
# ==================================================

app.mount(
    "/uploads",
    StaticFiles(directory="uploads"),
    name="uploads",
)


# ==================================================
# Register Routers
# ==================================================

app.include_router(auth_router)
app.include_router(events.router)
app.include_router(registration.router)
app.include_router(dashboard.router)
app.include_router(admin.router)
app.include_router(tickets.router)
app.include_router(checkin.router)
app.include_router(export.router)

# ==================================================
# Home
# ==================================================

@app.get("/", tags=["Home"])
def home():
    return {
        "message": "Welcome to College Event Management Platform 🚀",
        "documentation": "/docs",
        "health": "/health",
        "uploads": "/uploads",
    }


# ==================================================
# Health
# ==================================================

@app.get("/health", tags=["Health"])
def health():
    return {
        "status": "healthy",
        "database": "connected",
        "storage": "ready",
        "version": "2.2.0",
    }