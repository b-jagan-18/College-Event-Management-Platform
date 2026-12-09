from datetime import date, timedelta

from app.models.roles import UserRole
from tests.conftest import event_payload


def test_organizer_can_create_event(client, organizer):
    response = client.post("/events/", json=event_payload(), headers=organizer)
    assert response.status_code == 200, response.text
    body = response.json()
    assert body["title"] == "Robotics Workshop"
    assert body["is_active"] is True


def test_student_cannot_create_event(client, student):
    response = client.post("/events/", json=event_payload(), headers=student)
    assert response.status_code == 403


def test_create_event_requires_login(client):
    assert client.post("/events/", json=event_payload()).status_code == 401


def test_event_validation_rejects_bad_capacity(client, organizer):
    response = client.post("/events/", json=event_payload(capacity=0), headers=organizer)
    assert response.status_code == 422


def test_deadline_after_event_date_is_rejected(client, organizer):
    payload = event_payload(
        date=(date.today() + timedelta(days=3)).isoformat(),
        registration_deadline=(date.today() + timedelta(days=4)).isoformat(),
    )
    response = client.post("/events/", json=payload, headers=organizer)
    assert response.status_code == 422


def test_event_in_the_past_is_rejected(client, organizer):
    payload = event_payload(
        date=(date.today() - timedelta(days=1)).isoformat(),
        registration_deadline=None,
    )
    response = client.post("/events/", json=payload, headers=organizer)
    assert response.status_code == 422


def test_list_events_is_public_paginated_and_filterable(client, create_event):
    create_event(title="Robotics Workshop", category="Workshop")
    create_event(title="Music Night", category="Cultural")
    create_event(title="Robotics Expo", category="Exhibition")

    response = client.get("/events/", params={"size": 2})
    assert response.status_code == 200
    body = response.json()
    assert body["total"] == 3
    assert len(body["events"]) == 2
    assert body["has_next"] is True
    assert body["total_pages"] == 2

    by_title = client.get("/events/", params={"title": "robotics"}).json()
    assert {e["title"] for e in by_title["events"]} == {"Robotics Workshop", "Robotics Expo"}

    by_category = client.get("/events/", params={"category": "Cultural"}).json()
    assert [e["title"] for e in by_category["events"]] == ["Music Night"]


def test_get_missing_event_returns_404(client):
    assert client.get("/events/9999").status_code == 404


def test_only_owner_or_admin_can_update(client, create_event, make_user, login, admin):
    event = create_event()
    make_user("other@test.com", role=UserRole.ORGANIZER)
    other = login("other@test.com")

    forbidden = client.patch(f"/events/{event['id']}", json={"venue": "Hall B"}, headers=other)
    assert forbidden.status_code == 403

    allowed = client.patch(f"/events/{event['id']}", json={"venue": "Hall B"}, headers=admin)
    assert allowed.status_code == 200
    assert allowed.json()["venue"] == "Hall B"


def test_owner_can_delete_event(client, organizer, create_event):
    event = create_event()
    response = client.delete(f"/events/{event['id']}", headers=organizer)
    assert response.status_code == 200
    assert client.get(f"/events/{event['id']}").status_code == 404


def test_poster_upload_accepts_png_and_rejects_text(client, organizer, create_event):
    event = create_event()
    png = (
        b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01"
        b"\x08\x02\x00\x00\x00\x90wS\xde\x00\x00\x00\x0cIDATx\x9cc\xf8\xcf\xc0"
        b"\x00\x00\x03\x01\x01\x00\xc9\xfe\x92\xef\x00\x00\x00\x00IEND\xaeB`\x82"
    )
    ok = client.post(
        f"/events/{event['id']}/poster",
        files={"poster": ("poster.png", png, "image/png")},
        headers=organizer,
    )
    assert ok.status_code == 200, ok.text
    assert ok.json()["poster_url"].startswith("uploads/posters/")

    bad = client.post(
        f"/events/{event['id']}/poster",
        files={"poster": ("notes.txt", b"hello", "text/plain")},
        headers=organizer,
    )
    assert bad.status_code == 400
