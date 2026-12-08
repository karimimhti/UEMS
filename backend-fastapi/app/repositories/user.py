# app/repositories/user.py

from app.enums.user_role import UserRole
from app.models.user import User
from app.repositories.base import BaseRepository
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session


class UserRepository(BaseRepository[User]):
    def __init__(self, db: Session):
        super().__init__(User, db)

    def get_by_email(self, email: str) -> User | None:
        return self.db.scalar(select(User).where(User.email == email))

    def get_by_student_number(self, student_number: str) -> User | None:
        return self.db.scalar(select(User).where(User.student_number == student_number))

    def get_by_national_code(self, national_code: str) -> User | None:
        return self.db.scalar(select(User).where(User.national_code == national_code))

    def list_users(
        self,
        skip: int = 0,
        limit: int = 20,
        role: UserRole | None = None,
        search: str | None = None,
    ):
        query = self.db.query(User)

        # Filter by role
        if role is not None:
            query = query.filter(User.role == role)

        # Search by name, email, student number, national code or phone number
        if search:
            search_term = f"%{search.strip()}%"

            query = query.filter(
                or_(
                    User.first_name.ilike(search_term),
                    User.last_name.ilike(search_term),
                    User.email.ilike(search_term),
                    User.phone_number.ilike(search_term),
                    User.student_number.ilike(search_term),
                    User.national_code.ilike(search_term),
                )
            )

        # Total count before pagination
        total = query.with_entities(func.count(User.id)).scalar() or 0

        # Pagination
        users = query.order_by(User.created_at.desc()).offset(skip).limit(limit).all()

        return users, total
