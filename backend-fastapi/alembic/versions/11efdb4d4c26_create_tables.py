"""create tables

Revision ID: 11efdb4d4c26
Revises:
Create Date: 2026-12-03 10:38:48.828942

"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = "11efdb4d4c26"
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()

    # Define PostgreSQL ENUM types with Persian values and create_type=False
    faculty_enum = postgresql.ENUM(
        "دانشکده مهندسی",
        "دانشکده علوم",
        "دانشکده علوم انسانی",
        "دانشکده اقتصاد",
        "دانشکده هنر",
        name="faculty",
        create_type=False,
    )
    field_of_study_enum = postgresql.ENUM(
        "مهندسی کامپیوتر",
        "مهندسی برق",
        "مهندسی مکانیک",
        "مهندسی عمران",
        "مهندسی صنایع",
        "ریاضی",
        "فیزیک",
        "شیمی",
        "زیست ‌شناسی",
        "روان‌ شناسی",
        "حقوق",
        "ادبیات",
        "حسابداری",
        "مدیریت",
        "اقتصاد",
        "طراحی گرافیک",
        "معماری",
        name="fieldofstudy",
        create_type=False,
    )
    user_role_enum = postgresql.ENUM(
        "student",
        "organizer",
        "admin",
        name="userrole",
        create_type=False,
    )
    event_category_enum = postgresql.ENUM(
        "کارگاه",
        "سمینار",
        "مسابقه",
        "بازدید علمی",
        "سایر",
        name="eventcategory",
        create_type=False,
    )
    registration_status_enum = postgresql.ENUM(
        "confirmed",
        "waitlisted",
        name="registrationstatus",
        create_type=False,
    )

    # Explicitly create the enum types (checkfirst avoids errors if they exist)
    faculty_enum.create(bind, checkfirst=True)
    field_of_study_enum.create(bind, checkfirst=True)
    user_role_enum.create(bind, checkfirst=True)
    event_category_enum.create(bind, checkfirst=True)
    registration_status_enum.create(bind, checkfirst=True)

    op.create_table(
        "users",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("first_name", sa.String(length=32), nullable=False),
        sa.Column("last_name", sa.String(length=64), nullable=False),
        sa.Column("email", sa.String(length=64), nullable=False),
        sa.Column("hashed_password", sa.String(length=512), nullable=False),
        sa.Column("student_number", sa.String(length=11), nullable=True),
        sa.Column("national_code", sa.String(length=10), nullable=True),
        sa.Column("faculty", faculty_enum, nullable=True),
        sa.Column("field_of_study", field_of_study_enum, nullable=True),
        sa.Column("is_active", sa.Boolean(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column("role", user_role_enum, nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_users_email"), "users", ["email"], unique=True)
    op.create_index(op.f("ix_users_id"), "users", ["id"], unique=False)
    op.create_index(
        op.f("ix_users_national_code"), "users", ["national_code"], unique=True
    )
    op.create_index(
        op.f("ix_users_student_number"), "users", ["student_number"], unique=True
    )
    op.create_table(
        "events",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("title", sa.String(), nullable=False),
        sa.Column("description", sa.String(), nullable=True),
        sa.Column("category", event_category_enum, nullable=False),  # ← fixed
        sa.Column("start_time", sa.DateTime(), nullable=False),
        sa.Column("end_time", sa.DateTime(), nullable=False),
        sa.Column("location", sa.String(), nullable=False),
        sa.Column("capacity", sa.Integer(), nullable=False),
        sa.Column("is_cancelled", sa.Boolean(), nullable=False),
        sa.Column("organizer_id", sa.Integer(), nullable=False),
        sa.ForeignKeyConstraint(
            ["organizer_id"],
            ["users.id"],
        ),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_events_id"), "events", ["id"], unique=False)
    op.create_table(
        "registrations",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("event_id", sa.Integer(), nullable=False),
        sa.Column("status", registration_status_enum, nullable=False),  # ← fixed
        sa.Column(
            "created_at", sa.DateTime(), server_default=sa.text("now()"), nullable=False
        ),
        sa.ForeignKeyConstraint(
            ["event_id"],
            ["events.id"],
        ),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["users.id"],
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("user_id", "event_id", name="_user_event_uc"),
    )
    op.create_index(op.f("ix_registrations_id"), "registrations", ["id"], unique=False)


def downgrade() -> None:
    """Downgrade schema."""
    # ### commands auto generated by Alembic - please adjust! ###
    op.drop_index(op.f("ix_registrations_id"), table_name="registrations")
    op.drop_table("registrations")
    op.drop_index(op.f("ix_events_id"), table_name="events")
    op.drop_table("events")
    op.drop_index(op.f("ix_users_student_number"), table_name="users")
    op.drop_index(op.f("ix_users_national_code"), table_name="users")
    op.drop_index(op.f("ix_users_id"), table_name="users")
    op.drop_index(op.f("ix_users_email"), table_name="users")
    op.drop_table("users")
    # ### end Alembic commands ###
