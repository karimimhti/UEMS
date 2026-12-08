# tests/test_admin.py


import pytest
from app.enums.registration_status import RegistrationStatus
from app.enums.user_role import UserRole
from app.models.registration import Registration

# --------------------------------------------------
# List Users
# --------------------------------------------------


def test_list_users_success(
    client,
    admin_auth_headers,
    student_user,
    organizer_user,
):
    response = client.get(
        "/api/v1/admin/users",
        headers=admin_auth_headers,
    )

    assert response.status_code == 200

    data = response.json()

    assert "items" in data
    assert "total" in data
    assert data["total"] >= 3


def test_list_users_filter_by_role(
    client,
    admin_auth_headers,
    student_user,
):
    response = client.get(
        "/api/v1/admin/users",
        params={"role": UserRole.STUDENT.value},
        headers=admin_auth_headers,
    )

    assert response.status_code == 200

    data = response.json()

    assert all(user["role"] == UserRole.STUDENT.value for user in data["items"])


def test_list_users_search(
    client,
    admin_auth_headers,
    student_user,
):
    response = client.get(
        "/api/v1/admin/users",
        params={"search": student_user.email},
        headers=admin_auth_headers,
    )

    assert response.status_code == 200

    data = response.json()

    assert any(user["email"] == student_user.email for user in data["items"])


def test_list_users_pagination(
    client,
    admin_auth_headers,
    user_factory,
):
    user_factory()
    user_factory()

    response = client.get(
        "/api/v1/admin/users",
        params={"skip": 0, "limit": 1},
        headers=admin_auth_headers,
    )

    assert response.status_code == 200
    assert len(response.json()["items"]) == 1


def test_list_users_without_authentication(client):
    response = client.get("/api/v1/admin/users")

    assert response.status_code == 401


@pytest.mark.parametrize(
    "role_fixture",
    ["student_auth_headers", "organizer_auth_headers"],
)
def test_list_users_forbidden_for_non_admin(
    client,
    request,
    role_fixture,
):
    headers = request.getfixturevalue(role_fixture)

    response = client.get(
        "/api/v1/admin/users",
        headers=headers,
    )

    assert response.status_code == 403


# --------------------------------------------------
# Update User Role
# --------------------------------------------------


def test_update_user_role_success(
    client,
    admin_auth_headers,
    student_user,
):
    response = client.patch(
        f"/api/v1/admin/users/{student_user.id}/role",
        json={"role": UserRole.ORGANIZER.value},
        headers=admin_auth_headers,
    )

    assert response.status_code == 200
    assert response.json()["role"] == UserRole.ORGANIZER.value


def test_update_user_role_without_authentication(
    client,
    student_user,
):
    response = client.patch(
        f"/api/v1/admin/users/{student_user.id}/role",
        json={"role": UserRole.ORGANIZER.value},
    )

    assert response.status_code == 401


def test_update_user_role_forbidden_for_student(
    client,
    student_auth_headers,
    organizer_user,
):
    response = client.patch(
        f"/api/v1/admin/users/{organizer_user.id}/role",
        json={"role": UserRole.STUDENT.value},
        headers=student_auth_headers,
    )

    assert response.status_code == 403


# --------------------------------------------------
# Update User Active Status
# --------------------------------------------------


def test_deactivate_user_success(
    client,
    admin_auth_headers,
    student_user,
):
    response = client.patch(
        f"/api/v1/admin/users/{student_user.id}/active",
        json={"is_active": False},
        headers=admin_auth_headers,
    )

    assert response.status_code == 200
    assert response.json()["is_active"] is False


def test_activate_user_success(
    client,
    admin_auth_headers,
    user_factory,
):
    inactive_user = user_factory(is_active=False)

    response = client.patch(
        f"/api/v1/admin/users/{inactive_user.id}/active",
        json={"is_active": True},
        headers=admin_auth_headers,
    )

    assert response.status_code == 200
    assert response.json()["is_active"] is True


def test_update_user_active_without_authentication(
    client,
    student_user,
):
    response = client.patch(
        f"/api/v1/admin/users/{student_user.id}/active",
        json={"is_active": False},
    )

    assert response.status_code == 401


# --------------------------------------------------
# Delete Registration
# --------------------------------------------------


def test_delete_waitlisted_registration_success(
    client,
    db_session,
    admin_auth_headers,
    student_user,
    event,
):
    registration = Registration(
        user_id=student_user.id,
        event_id=event.id,
        status=RegistrationStatus.WAITLISTED,
    )

    db_session.add(registration)
    db_session.commit()
    db_session.refresh(registration)

    response = client.delete(
        f"/api/v1/admin/registrations/delete/{registration.id}",
        headers=admin_auth_headers,
    )

    assert response.status_code == 204

    deleted_registration = db_session.get(
        Registration,
        registration.id,
    )

    assert deleted_registration is None


def test_delete_registration_without_authentication(
    client,
):
    response = client.delete(
        "/api/v1/admin/registrations/delete/1",
    )

    assert response.status_code == 401


def test_delete_registration_forbidden_for_student(
    client,
    student_auth_headers,
):
    response = client.delete(
        "/api/v1/admin/registrations/delete/1",
        headers=student_auth_headers,
    )

    assert response.status_code == 403
