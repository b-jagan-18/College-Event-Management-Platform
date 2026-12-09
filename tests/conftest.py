"""Shared pytest fixtures.

The app reads its settings and creates upload folders at import time, so the
environment and working directory are prepared here *before* anything from
``app`` is imported. Every test gets a fresh SQLite database and no email is
ever sent.
"""

import os
import sys
import tempfile
from datetime import date, timedelta
from pathlib import Path

import pytest

PROJECT_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(PROJECT_ROOT))

# Isolated working directory for uploads, tickets, QR codes and exports.
_WORKDIR = tempfile.mkdtemp(prefix="event_mgmt_tests_")
os.chdir(_WORKDIR)

os.environ.update(
    {
        "DATABASE_URL": f"sqlite:///{Path(_WORKDIR) / 'bootstrap.db'}",
        "SECRET_KEY": "test-secret-key-for-pytest-only",
        "EMAIL_ADDRESS": "",
        "EMAIL_PASSWORD": "",
        "ADMIN_EMAIL": "admin@test.com",
        "ADMIN_PASSWORD": "AdminPass123",
    }
)

from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy import create_engine  # noqa: E402
from sqlalchemy.orm import sessionmaker  # noqa: E402
from sqlalchemy.pool import StaticPool  # noqa: E402

import app.main as main_module  # noqa: E402
from app.auth.hashing import hash_password  # noqa: E402
from app.database.database import Base, get_db  # noqa: E402
from app.models.roles import UserRole  # noqa: E402
from app.models.user import User  # noqa: E402
from app.services.email_service import EmailService  # noqa: E402

PASSWORD = "Password123"


@pytest.fixture()
def db_session_factory(monkeypatch):
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(bind=engine)
    factory = sessionmaker(autocommit=False, autoflush=False, bind=engine)

    # The startup seeder uses SessionLocal directly, so point it at the test DB.
    monkeypatch.setattr(main_module, "SessionLocal", factory)

    yield factory

    Base.metadata.drop_all(bind=engine)
    engine.dispose()


@pytest.fixture()
def sent_emails(monkeypatch):
    """Capture outgoing emails instead of talking to an SMTP server."""
    outbox = []

    def fake_send(recipient, subject, html_content, attachments=None):
        outbox.append(
            {"to": recipient, "subject": subject, "attachments": attachments or []}
        )
        return True

    monkeypatch.setattr(EmailService, "send_email", staticmethod(fake_send))
    return outbox


@pytest.fixture()
def client(db_session_factory, sent_emails):
    def override_get_db():
        db = db_session_factory()
        try:
            yield db
        finally:
            db.close()

    main_module.app.dependency_overrides[get_db] = override_get_db
    with TestClient(main_module.app) as test_client:
        yield test_client
    main_module.app.dependency_overrides.clear()


@pytest.fixture()
def make_user(db_session_factory):
    """Create a user directly in the database and return its id."""

    def _make_user(email, role=UserRole.STUDENT, name="Test User"):
        db = db_session_factory()
        try:
            user = User(
                name=name,
                email=email,
                hashed_password=hash_password(PASSWORD),
                role=role,
            )
            db.add(user)
            db.commit()
            return user.id
        finally:
            db.close()

    return _make_user


@pytest.fixture()
def login(client):
    """Return Authorization headers for an existing user."""

    def _login(email, password=PASSWORD):
        response = client.post(
            "/auth/login", data={"username": email, "password": password}
        )
        assert response.status_code == 200, response.text
        return {"Authorization": f"Bearer {response.json()['access_token']}"}

    return _login


@pytest.fixture()
def student(make_user, login):
    make_user("student@test.com", UserRole.STUDENT, name="Asha Student")
    return login("student@test.com")


@pytest.fixture()
def organizer(make_user, login):
    make_user("organizer@test.com", UserRole.ORGANIZER, name="Ravi Organizer")
    return login("organizer@test.com")


@pytest.fixture()
def admin(client, login):
    # The admin is created by the startup seeder from ADMIN_EMAIL/ADMIN_PASSWORD.
    return login("admin@test.com", "AdminPass123")


def event_payload(**overrides):
    payload = {
        "title": "Robotics Workshop",
        "description": "Hands-on session on building line-following robots.",
        "venue": "Main Auditorium",
        "date": (date.today() + timedelta(days=10)).isoformat(),
        "time": "10:00:00",
        "capacity": 2,
        "category": "Workshop",
        "registration_deadline": (date.today() + timedelta(days=5)).isoformat(),
    }
    payload.update(overrides)
    return payload


@pytest.fixture()
def create_event(client, organizer):
    def _create_event(headers=None, **overrides):
        response = client.post(
            "/events/", json=event_payload(**overrides), headers=headers or organizer
        )
        assert response.status_code == 200, response.text
        return response.json()

    return _create_event
