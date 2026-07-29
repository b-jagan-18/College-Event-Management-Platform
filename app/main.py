from fastapi import FastAPI

from app.database.database import Base, engine

# Import models
from app.models.user import User
from app.models.event import Event
from app.models.registration import Registration

# Import routers
from app.routes.auth import router as auth_router
from app.routes import events
from app.routes import registration
from app.routes import dashboard
from app.routes import admin


# Create database tables
Base.metadata.create_all(bind=engine)

# Create FastAPI app
app = FastAPI(
    title="College Event Management Platform",
    description="Backend API for managing college events, registrations, authentication, and organizer dashboard.",
    version="1.0.0"
)

# Register routers
app.include_router(auth_router)
app.include_router(events.router)
app.include_router(registration.router)
app.include_router(dashboard.router)
app.include_router(admin.router)

@app.get("/")
def home():
    return {
        "message": "Welcome to College Event Management Platform 🚀",
        "docs": "/docs",
        "health": "/health"
    }


@app.get("/health")
def health():
    return {
        "status": "Server Running Successfully ✅"
    }