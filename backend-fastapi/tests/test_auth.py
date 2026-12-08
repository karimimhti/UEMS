# tests/test_auth.py


def test_login_success(client, student_user):
    response = client.post(
        "/api/v1/auth/login",
        data={
            "username": student_user.email,
            "password": "TestPassword123",
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert "access_token" in data
    assert data["token_type"] == "bearer"


def test_login_with_wrong_password(client, student_user):
    response = client.post(
        "/api/v1/auth/login",
        data={
            "username": student_user.email,
            "password": "WrongPassword123",
        },
    )

    assert response.status_code == 401


def test_login_with_nonexistent_email(client):
    response = client.post(
        "/api/v1/auth/login",
        data={
            "username": "unknown@example.com",
            "password": "TestPassword123",
        },
    )

    assert response.status_code == 401


def test_get_me_success(client, student_auth_headers, student_user):
    response = client.get(
        "/api/v1/auth/me",
        headers=student_auth_headers,
    )

    assert response.status_code == 200

    data = response.json()

    assert data["email"] == student_user.email
    assert data["first_name"] == student_user.first_name
    assert data["last_name"] == student_user.last_name


def test_get_me_without_token(client):
    response = client.get("/api/v1/auth/me")

    assert response.status_code == 401


def test_get_me_with_invalid_token(client):
    response = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": "Bearer invalid-token"},
    )

    assert response.status_code == 401


def test_get_me_with_inactive_user(client, user_factory):
    inactive_user = user_factory(is_active=False)

    from app.core.security import create_access_token

    token = create_access_token(inactive_user.id)

    response = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 403
