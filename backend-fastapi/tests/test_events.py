# tests/test_events.py


from datetime import datetime, timedelta, timezone

import pytest
from app.enums.event_category import EventCategory
from app.enums.user_role import UserRole
from app.models.event import Event

# --------------------------------------------------
# Events
# --------------------------------------------------


def test_list_events_success(client, event, student_auth_headers):
    response = client.get("/api/v1/events", headers=student_auth_headers)

    assert response.status_code == 200

    data = response.json()

    assert "items" in data
    assert "total" in data
    assert data["total"] >= 1


def test_list_events_search(client, event, student_auth_headers):
    response = client.get(
        "/api/v1/events",
        params={"search": event.title},
        headers=student_auth_headers,
    )

    assert response.status_code == 200

    data = response.json()

    assert any(item["id"] == event.id for item in data["items"])


def test_list_events_filter_by_category(client, event, student_auth_headers):
    response = client.get(
        "/api/v1/events",
        params={"category": event.category.value},
        headers=student_auth_headers,
    )

    assert response.status_code == 200

    data = response.json()

    assert all(item["category"] == event.category.value for item in data["items"])


def test_list_events_pagination(client, event, student_auth_headers):
    response = client.get(
        "/api/v1/events", params={"skip": 0, "limit": 1}, headers=student_auth_headers
    )

    assert response.status_code == 200
    assert len(response.json()["items"]) <= 1


def test_list_events_invalid_limit(client, student_auth_headers):
    response = client.get(
        "/api/v1/events", params={"limit": 0}, headers=student_auth_headers
    )

    assert response.status_code == 422


# --------------------------------------------------
# Event Details
# --------------------------------------------------


def test_get_event_success(
    client,
    event,
    student_auth_headers,
):
    response = client.get(
        f"/api/v1/events/{event.id}",
        headers=student_auth_headers,
    )

    assert response.status_code == 200
    assert response.json()["id"] == event.id
    assert response.json()["title"] == event.title


def test_get_event_without_authentication(client, event):
    response = client.get(
        f"/api/v1/events/{event.id}",
    )

    assert response.status_code == 401


def test_get_nonexistent_event(
    client,
    student_auth_headers,
):
    response = client.get(
        "/api/v1/events/99999",
        headers=student_auth_headers,
    )

    assert response.status_code == 404


# --------------------------------------------------
# Manage Events
# --------------------------------------------------


def test_manage_events_as_organizer(
    client,
    organizer_auth_headers,
    event,
):
    response = client.get(
        "/api/v1/events/manage",
        headers=organizer_auth_headers,
    )

    assert response.status_code == 200
    assert "items" in response.json()


def test_manage_events_as_admin(
    client,
    admin_auth_headers,
    event,
):
    response = client.get(
        "/api/v1/events/manage",
        headers=admin_auth_headers,
    )

    assert response.status_code == 200


def test_manage_events_forbidden_for_student(
    client,
    student_auth_headers,
):
    response = client.get(
        "/api/v1/events/manage",
        headers=student_auth_headers,
    )

    assert response.status_code == 403


def test_manage_events_without_authentication(client):
    response = client.get("/api/v1/events/manage")

    assert response.status_code == 401


# --------------------------------------------------
# Create Event
# --------------------------------------------------


def test_create_event_success(
    client,
    organizer_auth_headers,
    event,
):
    now = datetime.now(timezone.utc)

    payload = {
        "title": "New Test Event",
        "description": "New event description",
        "category": event.category.value,
        "start_time": (now + timedelta(days=10)).isoformat(),
        "end_time": (now + timedelta(days=10, hours=2)).isoformat(),
        "location": "Test Location",
        "capacity": 20,
    }

    response = client.post(
        "/api/v1/events",
        json=payload,
        headers=organizer_auth_headers,
    )

    assert response.status_code == 201
    assert response.json()["title"] == payload["title"]
    assert response.json()["capacity"] == 20


def test_create_event_forbidden_for_student(
    client,
    student_auth_headers,
    event,
):
    now = datetime.now(timezone.utc)

    payload = {
        "title": "Unauthorized Event",
        "description": "Test",
        "category": event.category.value,
        "start_time": (now + timedelta(days=10)).isoformat(),
        "end_time": (now + timedelta(days=10, hours=2)).isoformat(),
        "location": "Test Location",
        "capacity": 10,
    }

    response = client.post(
        "/api/v1/events",
        json=payload,
        headers=student_auth_headers,
    )

    assert response.status_code == 403


def test_create_event_without_authentication(client, event):
    now = datetime.now(timezone.utc)

    payload = {
        "title": "Unauthorized Event",
        "description": "Test",
        "category": event.category.value,
        "start_time": (now + timedelta(days=10)).isoformat(),
        "end_time": (now + timedelta(days=10, hours=2)).isoformat(),
        "location": "Test Location",
        "capacity": 10,
    }

    response = client.post(
        "/api/v1/events",
        json=payload,
    )

    assert response.status_code == 401


# --------------------------------------------------
# Update Event
# --------------------------------------------------


def test_update_event_success(
    client,
    event,
    organizer_auth_headers,
):
    response = client.patch(
        f"/api/v1/events/{event.id}",
        json={"title": "Updated Test Event"},
        headers=organizer_auth_headers,
    )

    assert response.status_code == 200
    assert response.json()["title"] == "Updated Test Event"


def test_update_event_forbidden_for_student(
    client,
    event,
    student_auth_headers,
):
    response = client.patch(
        f"/api/v1/events/{event.id}",
        json={"title": "Unauthorized Update"},
        headers=student_auth_headers,
    )

    assert response.status_code == 403


def test_update_nonexistent_event(
    client,
    organizer_auth_headers,
):
    response = client.patch(
        "/api/v1/events/99999",
        json={"title": "Updated Event"},
        headers=organizer_auth_headers,
    )

    assert response.status_code == 404


# --------------------------------------------------
# Cancel Event
# --------------------------------------------------


def test_cancel_event_success(
    client,
    event,
    organizer_auth_headers,
):
    response = client.post(
        f"/api/v1/events/{event.id}/cancel",
        headers=organizer_auth_headers,
    )

    assert response.status_code == 200
    assert response.json()["is_cancelled"] is True


def test_cancel_event_forbidden_for_student(
    client,
    event,
    student_auth_headers,
):
    response = client.post(
        f"/api/v1/events/{event.id}/cancel",
        headers=student_auth_headers,
    )

    assert response.status_code == 403


# --------------------------------------------------
# Event Participants
# --------------------------------------------------


def test_get_event_participants_as_organizer(
    client,
    event,
    organizer_auth_headers,
):
    response = client.get(
        f"/api/v1/events/{event.id}/participants",
        headers=organizer_auth_headers,
    )

    assert response.status_code == 200


def test_get_event_participants_forbidden_for_student(
    client,
    event,
    student_auth_headers,
):
    response = client.get(
        f"/api/v1/events/{event.id}/participants",
        headers=student_auth_headers,
    )

    assert response.status_code == 403


def test_get_event_participants_without_authentication(
    client,
    event,
):
    response = client.get(
        f"/api/v1/events/{event.id}/participants",
    )

    assert response.status_code == 401
