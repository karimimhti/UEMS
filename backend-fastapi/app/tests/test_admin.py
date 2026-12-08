# tests/test_admin.py


def test_only_admin_can_list_users(client, student_headers, organizer_headers):
    assert client.get("/api/v1/admin/users", headers=student_headers).status_code == 403
    assert (
        client.get("/api/v1/admin/users", headers=organizer_headers).status_code == 403
    )


def test_admin_can_list_users(client, admin_headers):
    response = client.get("/api/v1/admin/users", headers=admin_headers)
    assert response.status_code == 200
    assert response.json()["total"] >= 1


def test_admin_can_promote_to_organizer(client, db, admin_headers, student_user):
    response = client.patch(
        f"/api/v1/admin/users/{student_user.id}/role",
        json={"role": "organizer"},
        headers=admin_headers,
    )
    assert response.status_code == 200
    assert response.json()["role"] == "organizer"


def test_admin_cannot_change_own_role(client, admin_headers, admin_user):
    response = client.patch(
        f"/api/v1/admin/users/{admin_user.id}/role",
        json={"role": "student"},
        headers=admin_headers,
    )
    assert response.status_code == 400


def test_admin_can_deactivate_user(
    client, db, admin_headers, student_user, student_headers
):
    response = client.patch(
        f"/api/v1/admin/users/{student_user.id}/active",
        json={"is_active": False},
        headers=admin_headers,
    )
    assert response.status_code == 200
    assert response.json()["is_active"] is False

    # Existing token should now be rejected because is_active=False
    me = client.get("/api/v1/auth/me", headers=student_headers)
    assert me.status_code == 403
