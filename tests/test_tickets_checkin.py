import csv

from app.models.roles import UserRole


def _register(client, headers, event_id):
    response = client.post(f"/registrations/{event_id}", headers=headers)
    assert response.status_code == 201, response.text
    return response.json()


def test_student_can_view_and_download_own_ticket(client, student, create_event):
    ticket_id = _register(client, student, create_event()["id"])["ticket_id"]

    ticket = client.get(f"/tickets/{ticket_id}", headers=student)
    assert ticket.status_code == 200, ticket.text
    assert ticket.json()["ticket_id"] == ticket_id
    assert ticket.json()["checked_in"] is False

    pdf = client.get(f"/tickets/{ticket_id}/download", headers=student)
    assert pdf.status_code == 200
    assert pdf.headers["content-type"] == "application/pdf"
    assert pdf.content.startswith(b"%PDF")


def test_other_student_cannot_view_ticket(client, student, create_event, make_user, login):
    ticket_id = _register(client, student, create_event()["id"])["ticket_id"]
    make_user("nosy@test.com")
    response = client.get(f"/tickets/{ticket_id}", headers=login("nosy@test.com"))
    assert response.status_code == 403


def test_unknown_ticket_returns_404(client, student):
    assert client.get("/tickets/IITH-00000000", headers=student).status_code == 404


def test_checkin_flow(client, student, organizer, create_event):
    ticket_id = _register(client, student, create_event()["id"])["ticket_id"]

    assert client.post(f"/checkin/{ticket_id}", headers=student).status_code == 403

    first = client.post(f"/checkin/{ticket_id}", headers=organizer)
    assert first.status_code == 200, first.text
    assert first.json()["checked_in"] is True
    assert first.json()["participant"] == "Asha Student"

    again = client.post(f"/checkin/{ticket_id}", headers=organizer)
    assert again.status_code == 400

    history = client.get("/checkin/history", headers=organizer)
    assert history.status_code == 200, history.text
    assert [h["ticket_id"] for h in history.json()] == [ticket_id]
    assert history.json()[0]["participant"] == "Asha Student"


def test_other_organizer_cannot_check_in(client, student, create_event, make_user, login):
    ticket_id = _register(client, student, create_event()["id"])["ticket_id"]
    make_user("rival@test.com", role=UserRole.ORGANIZER)
    response = client.post(f"/checkin/{ticket_id}", headers=login("rival@test.com"))
    assert response.status_code == 403


def test_csv_export(client, student, organizer, create_event):
    event = create_event()
    ticket_id = _register(client, student, event["id"])["ticket_id"]
    client.post(f"/checkin/{ticket_id}", headers=organizer)

    response = client.get(f"/export/event/{event['id']}", headers=organizer)
    assert response.status_code == 200
    assert response.headers["content-type"].startswith("text/csv")

    rows = list(csv.reader(response.text.splitlines()))
    assert rows[0] == ["Name", "Email", "Ticket ID", "Checked In", "Registered At"]
    assert rows[1][:4] == ["Asha Student", "student@test.com", ticket_id, "Yes"]


def test_csv_export_forbidden_for_students(client, student, create_event):
    event = create_event()
    assert client.get(f"/export/event/{event['id']}", headers=student).status_code == 403
