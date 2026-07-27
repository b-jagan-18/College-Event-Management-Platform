from fastapi import FastAPI
from app.routes.auth import router as auth_router
from app.database.database import Base, engine
from app.models.user import User

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="College Event Management Platform",
    version="1.0.0"
)

app.include_router(auth_router)

@app.get("/")
def home():
    return {
        "message": "Welcome to College Event Management Platform 🚀"
    }


@app.get("/health")
def health():
    return {
        "status": "Server Running Successfully ✅"
    }