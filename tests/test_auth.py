from datetime import datetime, timedelta, timezone

from jose import jwt


def test_health_reports_database_status(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"
    assert response.json()["database"] == "connected"


def test_register_creates_student_and_sends_welcome_email(client, sent_emails):
    response = client.post(
        "/auth/register",
        json={"name": "New Student", "email": "new@test.com", "password": "Password123"},
    )
    assert response.status_code == 200, response.text
    body = response.json()
    assert body["email"] == "new@test.com"
    assert body["role"] == "student"
    assert "hashed_password" not in body
    assert [mail["to"] for mail in sent_emails] == ["new@test.com"]


def test_register_rejects_duplicate_email(client):
    payload = {"name": "Dup User", "email": "dup@test.com", "password": "Password123"}
    assert client.post("/auth/register", json=payload).status_code == 200
    response = client.post("/auth/register", json=payload)
    assert response.status_code == 400
    assert response.json()["detail"] == "Email already registered"


def test_register_rejects_short_password_and_blank_name(client):
    response = client.post(
        "/auth/register",
        json={"name": " ", "email": "weak@test.com", "password": "short"},
    )
    assert response.status_code == 422


def test_register_ignores_requested_role(client):
    response = client.post(
        "/auth/register",
        json={
            "name": "Sneaky User",
            "email": "sneaky@test.com",
            "password": "Password123",
            "role": "admin",
        },
    )
    assert response.status_code == 200
    assert response.json()["role"] == "student"


def test_login_success_and_profile(client, student):
    response = client.get("/auth/profile", headers=student)
    assert response.status_code == 200
    assert response.json()["email"] == "student@test.com"


def test_login_wrong_password(client, make_user):
    make_user("someone@test.com")
    response = client.post(
        "/auth/login", data={"username": "someone@test.com", "password": "WrongPass1"}
    )
    assert response.status_code == 401


def test_profile_requires_token(client):
    assert client.get("/auth/profile").status_code == 401


def test_token_signed_with_old_hardcoded_key_is_rejected(client, make_user):
    """Tokens must be signed with SECRET_KEY from the environment, not a key in the source."""
    make_user("victim@test.com")
    forged = jwt.encode(
        {
            "sub": "victim@test.com",
            "exp": datetime.now(timezone.utc) + timedelta(minutes=5),
        },
        "this_is_a_super_secret_key_change_it_later",
        algorithm="HS256",
    )
    response = client.get("/auth/profile", headers={"Authorization": f"Bearer {forged}"})
    assert response.status_code == 401


def test_expired_token_is_rejected(client, make_user):
    make_user("late@test.com")
    expired = jwt.encode(
        {"sub": "late@test.com", "exp": datetime.now(timezone.utc) - timedelta(minutes=1)},
        "test-secret-key-for-pytest-only",
        algorithm="HS256",
    )
    response = client.get("/auth/profile", headers={"Authorization": f"Bearer {expired}"})
    assert response.status_code == 401
