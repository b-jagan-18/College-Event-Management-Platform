from app.models.roles import UserRole


def test_dashboard_overview_and_event_analytics(client, student, organizer, create_event):
    event = create_event(capacity=4)
    ticket_id = client.post(f"/registrations/{event['id']}", headers=student).json()["ticket_id"]
    client.post(f"/checkin/{ticket_id}", headers=organizer)

    overview = client.get("/dashboard/overview", headers=organizer)
    assert overview.status_code == 200, overview.text
    assert overview.json()["total_events"] == 1
    assert overview.json()["total_registrations"] == 1
    assert overview.json()["average_fill_rate"] == 25.0

    details = client.get(f"/dashboard/event/{event['id']}", headers=organizer)
    assert details.status_code == 200, details.text
    assert details.json()["participants"] == 1
    assert details.json()["checked_in"] == 1
    assert details.json()["remaining_seats"] == 3


def test_my_events_analytics(client, student, organizer, create_event):
    event = create_event(capacity=2)
    create_event(title="Second Event")
    client.post(f"/registrations/{event['id']}", headers=student)

    response = client.get("/dashboard/my-events", headers=organizer)
    assert response.status_code == 200, response.text
    by_title = {e["title"]: e for e in response.json()}
    assert by_title["Robotics Workshop"]["participants"] == 1
    assert by_title["Robotics Workshop"]["occupancy"] == 50.0
    assert by_title["Second Event"]["participants"] == 0


def test_admin_dashboard_sees_all_organizers(client, admin, student, create_event, make_user, login):
    create_event()
    make_user("second.org@test.com", role=UserRole.ORGANIZER)
    create_event(headers=login("second.org@test.com"), title="Chess Open")

    overview = client.get("/dashboard/overview", headers=admin).json()
    assert overview["total_events"] == 2
    assert overview["upcoming_events"] == 2

    titles = {e["title"] for e in client.get("/dashboard/my-events", headers=admin).json()}
    assert titles == {"Robotics Workshop", "Chess Open"}


def test_organizer_cannot_see_other_organizers_event_details(client, create_event, make_user, login):
    event = create_event()
    make_user("other.org@test.com", role=UserRole.ORGANIZER)
    response = client.get(f"/dashboard/event/{event['id']}", headers=login("other.org@test.com"))
    assert response.status_code == 403


def test_dashboard_forbidden_for_students(client, student):
    assert client.get("/dashboard/overview", headers=student).status_code == 403


def test_admin_lists_users_and_changes_roles(client, admin, make_user, login):
    user_id = make_user("promote@test.com")

    users = client.get("/admin/users", headers=admin)
    assert users.status_code == 200
    assert "promote@test.com" in {u["email"] for u in users.json()}

    promoted = client.patch(
        f"/admin/users/{user_id}/role", json={"role": "organizer"}, headers=admin
    )
    assert promoted.status_code == 200
    assert promoted.json()["role"] == "organizer"

    stats = client.get("/admin/statistics", headers=admin).json()
    assert stats["organizers"] == 1
    assert stats["admins"] == 1


def test_admin_cannot_change_own_role(client, admin):
    me = client.get("/auth/profile", headers=admin).json()
    response = client.patch(
        f"/admin/users/{me['id']}/role", json={"role": "student"}, headers=admin
    )
    assert response.status_code == 400


def test_admin_routes_forbidden_for_organizers(client, organizer):
    assert client.get("/admin/users", headers=organizer).status_code == 403


def test_seeded_admin_comes_from_environment(client, login):
    headers = login("admin@test.com", "AdminPass123")
    profile = client.get("/auth/profile", headers=headers).json()
    assert profile["role"] == UserRole.ADMIN.value
