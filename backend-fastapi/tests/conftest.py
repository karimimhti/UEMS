# tests/conftest.py


from datetime import datetime, timedelta, timezone
from itertools import count

import pytest
from app.core.config import settings
from app.core.security import create_access_token, hash_password
from app.db.base import Base
from app.db.session import get_db
from app.enums.event_category import EventCategory
from app.enums.user_role import UserRole
from app.main import app
from app.models.event import Event
from app.models.registration import Registration
from app.models.user import User
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.engine import make_url
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

# --------------------------------------------------
# Database
# --------------------------------------------------


@pytest.fixture
def db_session():
    """
    Create an isolated in-memory SQLite database
    for each test.
    """

    database_url = settings.DATABASE_TEST_URL

    if not database_url:
        raise RuntimeError("DATABASE_TEST_URL is not configured.")

    database_name = make_url(database_url).database

    if database_name != "uems_db_test":
        raise RuntimeError("Tests must run against uems_db_test database.")

    engine = create_engine(database_url)

    Base.metadata.create_all(bind=engine)

    connection = engine.connect()
    transaction = connection.begin()

    TestingSessionLocal = sessionmaker(
        autocommit=False,
        autoflush=False,
        bind=connection,
    )

    db = TestingSessionLocal()

    try:
        yield db
    finally:
        db.close()
        transaction.rollback()
        connection.close()

        Base.metadata.drop_all(bind=engine)
        engine.dispose()


# --------------------------------------------------
# FastAPI Test Client
# --------------------------------------------------


@pytest.fixture
def client(db_session):
    """
    Override the application's database dependency
    with the test database.
    """

    def override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = override_get_db

    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.clear()


# --------------------------------------------------
# User Factory
# --------------------------------------------------


@pytest.fixture
def user_factory(db_session):
    """
    Factory for creating test users with different roles.
    """

    user_counter = count(1)

    def create_user(
        role=UserRole.STUDENT,
        email=None,
        password="TestPassword123",
        is_active=True,
    ):
        number = next(user_counter)

        user = User(
            first_name="Test",
            last_name=f"User{number}",
            email=email or f"user{number}@example.com",
            phone_number=f"091200000{number:02d}",
            hashed_password=hash_password(password),
            student_number=(
                f"4000000{number:04d}" if role == UserRole.STUDENT else None
            ),
            national_code=f"{number:010d}",
            is_active=is_active,
            role=role,
        )

        db_session.add(user)
        db_session.commit()
        db_session.refresh(user)

        return user

    return create_user


# --------------------------------------------------
# Users
# --------------------------------------------------


@pytest.fixture
def student_user(user_factory):
    return user_factory(role=UserRole.STUDENT)


@pytest.fixture
def organizer_user(user_factory):
    return user_factory(role=UserRole.ORGANIZER)


@pytest.fixture
def admin_user(user_factory):
    return user_factory(role=UserRole.ADMIN)


# --------------------------------------------------
# Authentication Tokens
# --------------------------------------------------


@pytest.fixture
def student_token(student_user):
    return create_access_token(student_user.id)


@pytest.fixture
def organizer_token(organizer_user):
    return create_access_token(organizer_user.id)


@pytest.fixture
def admin_token(admin_user):
    return create_access_token(admin_user.id)


# --------------------------------------------------
# Authentication Headers
# --------------------------------------------------


@pytest.fixture
def student_auth_headers(student_token):
    return {"Authorization": f"Bearer {student_token}"}


@pytest.fixture
def organizer_auth_headers(organizer_token):
    return {"Authorization": f"Bearer {organizer_token}"}


@pytest.fixture
def admin_auth_headers(admin_token):
    return {"Authorization": f"Bearer {admin_token}"}


# --------------------------------------------------
# Event
# --------------------------------------------------


@pytest.fixture
def event(db_session, organizer_user):
    """
    Create a future event owned by the test organizer.
    """

    now = datetime.now(timezone.utc)

    event = Event(
        title="Test Event",
        description="Test event description",
        category=next(iter(EventCategory)),
        start_time=now + timedelta(days=7),
        end_time=now + timedelta(days=7, hours=2),
        location="Test Location",
        capacity=10,
        is_cancelled=False,
        organizer_id=organizer_user.id,
    )

    db_session.add(event)
    db_session.commit()
    db_session.refresh(event)

    return event
