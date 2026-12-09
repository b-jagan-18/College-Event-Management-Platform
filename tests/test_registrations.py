import os
from datetime import date, timedelta

from app.models.event import Event
from app.models.roles import UserRole


def test_student_registration_creates_ticket_qr_pdf_and_email(
    client, student, create_event, sent_emails
):
    event = create_event()
    response = client.post(f"/registrations/{event['id']}", headers=student)
    assert response.status_code == 201, response.text
    body = response.json()

    assert body["ticket_id"].startswith("IITH-")
    assert os.path.isfile(body["qr_code_path"])
    assert os.path.isfile(body["pdf_ticket_path"])

    ticket_mails = [m for m in sent_emails if m["subject"].startswith("Your Ticket")]
    assert len(ticket_mails) == 1
    assert ticket_mails[0]["to"] == "student@test.com"
    assert ticket_mails[0]["attachments"] == [body["pdf_ticket_path"]]


def test_duplicate_registration_is_rejected(client, student, create_event):
    event = create_event()
    assert client.post(f"/registrations/{event['id']}", headers=student).status_code == 201
    second = client.post(f"/registrations/{event['id']}", headers=student)
    assert second.status_code == 409


def test_capacity_is_enforced(client, create_event, make_user, login):
    event = create_event(capacity=1)
    make_user("first@test.com")
    make_user("second@test.com")

    assert client.post(f"/registrations/{event['id']}", headers=login("first@test.com")).status_code == 201
    full = client.post(f"/registrations/{event['id']}", headers=login("second@test.com"))
    assert full.status_code == 400
    assert full.json()["detail"] == "Event is full."


def test_registration_deadline_is_enforced(client, student, create_event):
    event = create_event(registration_deadline=(date.today() - timedelta(days=1)).isoformat())
    response = client.post(f"/registrations/{event['id']}", headers=student)
    assert response.status_code == 400
    assert response.json()["detail"] == "Registration deadline has passed."


def test_cannot_register_for_past_event(client, student, create_event, db_session_factory):
    event = create_event(registration_deadline=None)
    db = db_session_factory()
    db.get(Event, event["id"]).date = date.today() - timedelta(days=1)
    db.commit()
    db.close()

    response = client.post(f"/registrations/{event['id']}", headers=student)
    assert response.status_code == 400
    assert response.json()["detail"] == "This event has already taken place."


def test_cannot_register_for_inactive_event(client, organizer, student, create_event):
    event = create_event()
    client.patch(f"/events/{event['id']}", json={"is_active": False}, headers=organizer)
    response = client.post(f"/registrations/{event['id']}", headers=student)
    assert response.status_code == 400


def test_organizer_cannot_register_for_own_event(client, organizer, create_event):
    event = create_event()
    response = client.post(f"/registrations/{event['id']}", headers=organizer)
    assert response.status_code == 400


def test_registration_still_succeeds_when_email_fails(client, student, create_event, monkeypatch):
    from app.services.email_service import EmailService

    def broken_send(*args, **kwargs):
        raise ConnectionError("SMTP is down")

    monkeypatch.setattr(EmailService, "send_email", staticmethod(broken_send))
    event = create_event()
    response = client.post(f"/registrations/{event['id']}", headers=student)
    assert response.status_code == 201


def test_my_registrations_and_cancel(client, student, create_event):
    event = create_event()
    registration = client.post(f"/registrations/{event['id']}", headers=student).json()

    mine = client.get("/registrations/me", headers=student)
    assert mine.status_code == 200
    assert [r["ticket_id"] for r in mine.json()] == [registration["ticket_id"]]

    cancelled = client.delete(f"/registrations/{event['id']}", headers=student)
    assert cancelled.status_code == 200
    assert not os.path.exists(registration["pdf_ticket_path"])
    assert client.get("/registrations/me", headers=student).json() == []


def test_participants_visible_only_to_owner_or_admin(
    client, student, organizer, admin, create_event, make_user, login
):
    event = create_event()
    client.post(f"/registrations/{event['id']}", headers=student)

    owner_view = client.get(f"/registrations/event/{event['id']}", headers=organizer)
    assert owner_view.status_code == 200
    assert [p["email"] for p in owner_view.json()] == ["student@test.com"]

    assert client.get(f"/registrations/event/{event['id']}", headers=admin).status_code == 200
    assert client.get(f"/registrations/event/{event['id']}", headers=student).status_code == 403

    make_user("rival@test.com", role=UserRole.ORGANIZER)
    rival = login("rival@test.com")
    assert client.get(f"/registrations/event/{event['id']}", headers=rival).status_code == 403
