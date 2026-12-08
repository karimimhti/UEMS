# app/scripts/create_admin.py

from getpass import getpass

from app.core.security import hash_password
from app.db.session import SessionLocal
from app.enums.user_role import UserRole
from app.models.user import User
from sqlalchemy import select


def create_admin():
    print("\n========== Create Admin ==========\n")

    first_name = input("First name: ").strip()
    last_name = input("Last name: ").strip()
    email = input("Email: ").strip().lower()
    phone_number = input("Phone number: ").strip()
    national_code = input("National code: ").strip()

    password = getpass("Password: ")
    confirm_password = getpass("Confirm password: ")

    if not first_name or not last_name or not email:
        print("\nError: All fields are required.")
        return

    if len(password) < 8:
        print("\nError: Password must be at least 8 characters.")
        return

    if password != confirm_password:
        print("\nError: Passwords do not match.")
        return

    db = SessionLocal()

    try:
        existing_user = db.scalar(select(User).where(User.email == email))

        if existing_user:
            print("\nError: This email is already registered.")
            return

        admin = User(
            first_name=first_name,
            last_name=last_name,
            email=email,
            phone_number=phone_number,
            national_code=national_code,
            hashed_password=hash_password(password),
            role=UserRole.ADMIN,
            is_active=True,
        )

        db.add(admin)
        db.commit()
        db.refresh(admin)

        print("\nAdmin created successfully!")
        print(f"ID: {admin.id}")
        print(f"Name: {admin.full_name}")
        print(f"Email: {admin.email}")
        print(f"Role: {admin.role.value}")

    except Exception as e:
        db.rollback()
        print(f"\nError creating admin: {e}")

    finally:
        db.close()


if __name__ == "__main__":
    create_admin()
