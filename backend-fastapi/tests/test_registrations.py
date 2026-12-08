# tests/test_registrations.py

from datetime import datetime, timedelta, timezone

from app.enums.registration_status import RegistrationStatus
from app.models.registration import Registration

# --------------------------------------------------
# Register
# --------------------------------------------------


def test_register_event_success(
    client,
    event,
    student_auth_headers,
):
    response = client.post(
        f"/api/v1/registrations/events/{event.id}",
        headers=student_auth_headers,
    )

    assert response.status_code == 201
    assert response.json()["status"] == RegistrationStatus.CONFIRMED.value


def test_register_event_without_authentication(client, event):
    response = client.post(
        f"/api/v1/registrations/events/{event.id}",
    )

    assert response.status_code == 401


def test_register_event_forbidden_for_organizer(
    client,
    event,
    organizer_auth_headers,
):
    response = client.post(
        f"/api/v1/registrations/events/{event.id}",
        headers=organizer_auth_headers,
    )

    assert response.status_code == 403


def test_register_nonexistent_event(
    client,
    student_auth_headers,
):
    response = client.post(
        "/api/v1/registrations/events/99999",
        headers=student_auth_headers,
    )

    assert response.status_code == 404


def test_duplicate_registration(
    client,
    event,
    student_auth_headers,
):
    first_response = client.post(
        f"/api/v1/registrations/events/{event.id}",
        headers=student_auth_headers,
    )

    assert first_response.status_code == 201

    second_response = client.post(
        f"/api/v1/registrations/events/{event.id}",
        headers=student_auth_headers,
    )

    assert second_response.status_code in (400, 409)


# --------------------------------------------------
# Waitlist
# --------------------------------------------------


def test_register_when_event_is_full(
    client,
    db_session,
    event,
    student_auth_headers,
    user_factory,
):
    event.capacity = 1
    db_session.commit()

    first_response = client.post(
        f"/api/v1/registrations/events/{event.id}",
        headers=student_auth_headers,
    )

    assert first_response.status_code == 201
    assert first_response.json()["status"] == RegistrationStatus.CONFIRMED.value

    second_student = user_factory()

    from app.core.security import create_access_token

    second_token = create_access_token(second_student.id)

    second_response = client.post(
        f"/api/v1/registrations/events/{event.id}",
        headers={"Authorization": f"Bearer {second_token}"},
    )

    assert second_response.status_code == 201
    assert second_response.json()["status"] == RegistrationStatus.WAITLISTED.value


# --------------------------------------------------
# Cancel Registration
# --------------------------------------------------


def test_cancel_registration_success(
    client,
    db_session,
    event,
    student_user,
    student_auth_headers,
):
    registration = Registration(
        user_id=student_user.id,
        event_id=event.id,
        status=RegistrationStatus.CONFIRMED,
    )

    db_session.add(registration)
    db_session.commit()

    response = client.delete(
        f"/api/v1/registrations/events/{event.id}",
        headers=student_auth_headers,
    )

    assert response.status_code == 204

    remaining_registration = (
        db_session.query(Registration)
        .filter(
            Registration.user_id == student_user.id,
            Registration.event_id == event.id,
        )
        .first()
    )

    assert remaining_registration is None


def test_cancel_registration_without_authentication(
    client,
    event,
):
    response = client.delete(
        f"/api/v1/registrations/events/{event.id}",
    )

    assert response.status_code == 401


def test_cancel_registration_forbidden_for_organizer(
    client,
    event,
    organizer_auth_headers,
):
    response = client.delete(
        f"/api/v1/registrations/events/{event.id}",
        headers=organizer_auth_headers,
    )

    assert response.status_code == 403


def test_cancel_nonexistent_registration(
    client,
    event,
    student_auth_headers,
):
    response = client.delete(
        f"/api/v1/registrations/events/{event.id}",
        headers=student_auth_headers,
    )

    assert response.status_code in (400, 404)


def test_cancel_registration_promotes_waitlisted_user(
    client,
    db_session,
    event,
    student_user,
    student_auth_headers,
    user_factory,
):
    event.capacity = 1

    waitlisted_student = user_factory()

    confirmed_registration = Registration(
        user_id=student_user.id,
        event_id=event.id,
        status=RegistrationStatus.CONFIRMED,
    )

    waitlisted_registration = Registration(
        user_id=waitlisted_student.id,
        event_id=event.id,
        status=RegistrationStatus.WAITLISTED,
    )

    db_session.add_all(
        [
            confirmed_registration,
            waitlisted_registration,
        ]
    )
    db_session.commit()

    response = client.delete(
        f"/api/v1/registrations/events/{event.id}",
        headers=student_auth_headers,
    )

    assert response.status_code == 204

    db_session.refresh(waitlisted_registration)

    assert waitlisted_registration.status == RegistrationStatus.CONFIRMED


# --------------------------------------------------
# My Registrations
# --------------------------------------------------


def test_get_my_registrations_success(
    client,
    db_session,
    event,
    student_user,
    student_auth_headers,
):
    registration = Registration(
        user_id=student_user.id,
        event_id=event.id,
        status=RegistrationStatus.CONFIRMED,
    )

    db_session.add(registration)
    db_session.commit()

    response = client.get(
        "/api/v1/registrations/me",
        headers=student_auth_headers,
    )

    assert response.status_code == 200

    data = response.json()

    assert isinstance(data, list)
    assert len(data) == 1
    assert data[0]["event_id"] == event.id


def test_get_my_registrations_empty(
    client,
    student_auth_headers,
):
    response = client.get(
        "/api/v1/registrations/me",
        headers=student_auth_headers,
    )

    assert response.status_code == 200
    assert response.json() == []


def test_get_my_registrations_without_authentication(client):
    response = client.get("/api/v1/registrations/me")

    assert response.status_code == 401


def test_get_my_registrations_forbidden_for_organizer(
    client,
    organizer_auth_headers,
):
    response = client.get(
        "/api/v1/registrations/me",
        headers=organizer_auth_headers,
    )

    assert response.status_code == 403


# --------------------------------------------------
# Registration After Event Starts
# --------------------------------------------------


def test_register_after_event_started(
    client,
    db_session,
    event,
    student_auth_headers,
):
    event.start_time = datetime.now(timezone.utc) - timedelta(hours=1)
    event.end_time = datetime.now(timezone.utc) + timedelta(hours=1)

    db_session.commit()

    response = client.post(
        f"/api/v1/registrations/events/{event.id}",
        headers=student_auth_headers,
    )

    assert response.status_code in (400, 409)


def test_cancel_after_event_started(
    client,
    db_session,
    event,
    student_user,
    student_auth_headers,
):
    event.start_time = datetime.now(timezone.utc) - timedelta(hours=1)
    event.end_time = datetime.now(timezone.utc) + timedelta(hours=1)

    registration = Registration(
        user_id=student_user.id,
        event_id=event.id,
        status=RegistrationStatus.CONFIRMED,
    )

    db_session.add(registration)
    db_session.commit()

    response = client.delete(
        f"/api/v1/registrations/events/{event.id}",
        headers=student_auth_headers,
    )

    assert response.status_code in (400, 409)

    db_session.expire_all()

    remaining_registration = (
        db_session.query(Registration)
        .filter(
            Registration.user_id == student_user.id,
            Registration.event_id == event.id,
        )
        .first()
    )

    assert remaining_registration is not None
