# app/tests/conftest.py

import pytest
from app.core.security import hash_password
from app.db.base import Base
from app.db.session import get_db
from app.enums.faculty import Faculty
from app.enums.field_of_study import FieldOfStudy
from app.enums.user_role import UserRole
from app.main import app
from app.models.user import User
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

TEST_DATABASE_URL = "postgresql+psycopg2://postgres:root@localhost:5433/uems_db_test"

engine = create_engine(TEST_DATABASE_URL)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture(scope="function")
def db():
    Base.metadata.create_all(bind=engine)
    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()
        Base.metadata.drop_all(bind=engine)


@pytest.fixture(scope="function")
def client(db):
    def override_get_db():
        try:
            yield db
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


@pytest.fixture
def admin_user(db) -> User:
    user = User(
        first_name="Admin",
        last_name="System",
        email="admin@test.com",
        hashed_password=hash_password("admin12345"),
        student_number=None,
        national_code=None,
        faculty=None,
        field_of_study=None,
        role=UserRole.ADMIN,
        is_active=True,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@pytest.fixture
def organizer_user(db) -> User:
    user = User(
        first_name="Organizer",
        last_name="One",
        email="organizer@test.com",
        hashed_password=hash_password("org12345"),
        student_number="400000001",
        national_code="0000000001",
        faculty=Faculty.ENGINEERING,
        field_of_study=FieldOfStudy.SOFTWARE_ENGINEERING,
        role=UserRole.ORGANIZER,
        is_active=True,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@pytest.fixture
def student_user(db) -> User:
    user = User(
        first_name="Student",
        last_name="One",
        email="student1@test.com",
        hashed_password=hash_password("stu12345"),
        student_number="401000001",
        national_code="1000000001",
        faculty=Faculty.ENGINEERING,
        field_of_study=FieldOfStudy.SOFTWARE_ENGINEERING,
        role=UserRole.STUDENT,
        is_active=True,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@pytest.fixture
def second_student(db) -> User:
    user = User(
        first_name="Student",
        last_name="Two",
        email="student2@test.com",
        hashed_password=hash_password("stu12345"),
        student_number="401000002",
        national_code="1000000002",
        faculty=Faculty.ENGINEERING,
        field_of_study=FieldOfStudy.SOFTWARE_ENGINEERING,
        role=UserRole.STUDENT,
        is_active=True,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def _get_token(client, email: str, password: str) -> str:
    response = client.post(
        "/api/v1/auth/login",
        data={"username": email, "password": password},
    )
    assert response.status_code == 200, response.text
    return response.json()["access_token"]


@pytest.fixture
def admin_headers(client, admin_user) -> dict:
    token = _get_token(client, "admin@test.com", "admin12345")
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def organizer_headers(client, organizer_user) -> dict:
    token = _get_token(client, "organizer@test.com", "org12345")
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def student_headers(client, student_user) -> dict:
    token = _get_token(client, "student1@test.com", "stu12345")
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def second_student_headers(client, second_student) -> dict:
    token = _get_token(client, "student2@test.com", "stu12345")
    return {"Authorization": f"Bearer {token}"}
