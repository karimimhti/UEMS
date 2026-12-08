# tests/test_events.py

from datetime import datetime, timedelta, timezone

import pytest


@pytest.fixture
def event(client, organizer_headers):
    start = datetime.now(timezone.utc) + timedelta(days=1)
    end = start + timedelta(hours=2)
    response = client.post(
        "/api/v1/events",
        json={
            "title": "Original Title",
            "description": "desc",
            "category": "کارگاه",
            "start_time": start.isoformat(),
            "end_time": end.isoformat(),
            "location": "Hall A",
            "capacity": 5,
        },
        headers=organizer_headers,
    )
    assert response.status_code == 201, response.text
    return response.json()


def test_update_own_event(client, event, organizer_headers):
    response = client.patch(
        f"/api/v1/events/{event['id']}",
        json={"title": "Updated Title"},
        headers=organizer_headers,
    )
    assert response.status_code == 200
    assert response.json()["title"] == "Updated Title"


def test_only_organizer_can_create_event(client, student_headers):
    start = datetime.now(timezone.utc) + timedelta(days=1)
    end = start + timedelta(hours=2)
    response = client.post(
        "/api/v1/events",
        json={
            "title": "Nope",
            "category": "کارگاه",
            "start_time": start.isoformat(),
            "end_time": end.isoformat(),
            "location": "X",
            "capacity": 1,
        },
        headers=student_headers,
    )
    assert response.status_code == 403


def test_cannot_edit_someone_elses_event(client, db, event, organizer_user):
    """Another organizer cannot edit an event they don't own."""
    from app.core.security import hash_password
    from app.enums.faculty import Faculty
    from app.enums.field_of_study import FieldOfStudy
    from app.enums.user_role import UserRole
    from app.models.user import User

    other = User(
        first_name="Other",
        last_name="Organizer",
        email="other_org@test.com",
        hashed_password=hash_password("org12345"),
        student_number="400000099",
        national_code="0000000099",
        faculty=Faculty.ENGINEERING,
        field_of_study=FieldOfStudy.SOFTWARE_ENGINEERING,
        role=UserRole.ORGANIZER,
        is_active=True,
    )
    db.add(other)
    db.commit()

    token = client.post(
        "/api/v1/auth/login",
        data={"username": "other_org@test.com", "password": "org12345"},
    ).json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    response = client.patch(
        f"/api/v1/events/{event['id']}",
        json={"title": "Hacked"},
        headers=headers,
    )
    assert response.status_code == 403


def test_cannot_modify_started_event(client, db, event, organizer_headers):
    from app.models.event import Event

    db_event = db.get(Event, event["id"])
    db_event.start_time = datetime.now(timezone.utc) - timedelta(hours=1)
    db.commit()

    response = client.patch(
        f"/api/v1/events/{event['id']}",
        json={"title": "Too late"},
        headers=organizer_headers,
    )
    assert response.status_code == 400


def test_event_search_and_filter(client, organizer_headers):
    start = datetime.now(timezone.utc) + timedelta(days=2)
    end = start + timedelta(hours=1)
    client.post(
        "/api/v1/events",
        json={
            "title": "Python Workshop",
            "category": "کارگاه",
            "start_time": start.isoformat(),
            "end_time": end.isoformat(),
            "location": "Lab",
            "capacity": 10,
        },
        headers=organizer_headers,
    )

    response = client.get("/api/v1/events", params={"search": "Python"})
    assert response.status_code == 200
    assert any("Python" in e["title"] for e in response.json()["items"])

    response = client.get("/api/v1/events", params={"category": "سمینار"})
    assert response.status_code == 200
    for e in response.json()["items"]:
        assert e["category"] == "سمینار"
