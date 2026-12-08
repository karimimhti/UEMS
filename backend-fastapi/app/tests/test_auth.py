# tests/test_auth.py


def test_register_student(client):
    response = client.post(
        "/api/v1/auth/register",
        json={
            "first_name": "New",
            "last_name": "Student",
            "email": "new@test.com",
            "password": "secret123",
            "student_number": "401000099",
            "national_code": "1000000099",
            "faculty": "دانشکده مهندسی",
            "field_of_study": "مهندسی کامپیوتر",
        },
    )
    assert response.status_code == 201
    body = response.json()
    assert body["email"] == "new@test.com"
    assert body["role"] == "student"
    assert "hashed_password" not in body


def test_register_duplicate_email(client, student_user):
    response = client.post(
        "/api/v1/auth/register",
        json={
            "first_name": "X",
            "last_name": "Y",
            "email": "student1@test.com",
            "password": "secret123",
            "student_number": "401000098",
            "national_code": "1000000098",
            "faculty": "دانشکده مهندسی",
            "field_of_study": "مهندسی کامپیوتر",
        },
    )
    assert response.status_code == 400


def test_register_faculty_field_mismatch(client):
    response = client.post(
        "/api/v1/auth/register",
        json={
            "first_name": "X",
            "last_name": "Y",
            "email": "mismatch@test.com",
            "password": "secret123",
            "student_number": "401000097",
            "national_code": "1000000097",
            "faculty": "دانشکده مهندسی",
            "field_of_study": "روان‌ شناسی",
        },
    )
    assert response.status_code == 400


def test_login_success(client, student_user):
    response = client.post(
        "/api/v1/auth/login",
        data={"username": "student1@test.com", "password": "stu12345"},
    )
    assert response.status_code == 200
    assert "access_token" in response.json()


def test_login_wrong_password(client, student_user):
    response = client.post(
        "/api/v1/auth/login",
        data={"username": "student1@test.com", "password": "wrong"},
    )
    assert response.status_code == 401


def test_login_inactive_user(client, db, student_user):
    student_user.is_active = False
    db.commit()
    response = client.post(
        "/api/v1/auth/login",
        data={"username": "student1@test.com", "password": "stu12345"},
    )
    assert response.status_code == 403


def test_me_endpoint(client, student_headers):
    response = client.get("/api/v1/auth/me", headers=student_headers)
    assert response.status_code == 200
    assert response.json()["email"] == "student1@test.com"
