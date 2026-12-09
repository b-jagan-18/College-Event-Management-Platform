import os
from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.config import settings
from app.database.database import SessionLocal, get_db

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
os.makedirs("uploads/exports", exist_ok=True)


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
- QR Code Ticket Generation
- PDF Ticket Generation
- QR Check-in
- CSV Export
- Email Notifications
- PostgreSQL Database
- File Uploads
""",
    version="2.2.0",
    lifespan=lifespan,
)


# ==================================================
# CORS
# ==================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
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
def root():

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
def health(db: Session = Depends(get_db)):

    try:
        db.execute(text("SELECT 1"))
        database = "connected"
    except SQLAlchemyError:
        database = "unavailable"

    healthy = database == "connected"

    return JSONResponse(
        status_code=200 if healthy else 503,
        content={
            "status": "healthy" if healthy else "degraded",
            "database": database,
            "storage": "ready" if os.path.isdir("uploads") else "missing",
            "version": "2.2.0",
        },
    )