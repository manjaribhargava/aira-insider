"""add auth fields to members; drop enrollments

Revision ID: 0002
Revises: 0001
Create Date: 2026-04-20 00:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


revision: str = "0002"
down_revision: Union[str, None] = "0001"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Enable pgcrypto (for gen_random_uuid on future tables; also safe if already enabled)
    op.execute('CREATE EXTENSION IF NOT EXISTS "pgcrypto"')

    # Add auth / signup columns to members
    op.add_column(
        "members",
        sa.Column("auth_user_id", postgresql.UUID(as_uuid=True), nullable=True, unique=True),
    )
    op.add_column(
        "members",
        sa.Column("status", sa.String(), nullable=False, server_default="pending"),
    )
    op.add_column("members", sa.Column("first_name", sa.String(), nullable=True))
    op.add_column("members", sa.Column("last_name", sa.String(), nullable=True))
    op.add_column("members", sa.Column("job_title", sa.String(), nullable=True))
    op.add_column("members", sa.Column("why", sa.String(), nullable=True))

    # Any existing rows are decorative seed members without a real auth user
    # — mark them active so they keep showing up on the leaderboard.
    op.execute("UPDATE members SET status = 'active' WHERE auth_user_id IS NULL")

    # Indexes for fast lookup
    op.create_index("ix_members_status", "members", ["status"])
    op.create_index("ix_members_auth_user_id", "members", ["auth_user_id"], unique=True)

    # Drop the enrollments table — pending `members` rows replace it
    op.drop_table("enrollments")
    op.execute("DROP TYPE IF EXISTS enroll_status")


def downgrade() -> None:
    # Recreate enroll_status enum + enrollments table
    op.execute("""
        DO $$ BEGIN
            CREATE TYPE enroll_status AS ENUM ('pending', 'approved', 'rejected');
        EXCEPTION WHEN duplicate_object THEN null; END $$;
    """)
    op.create_table(
        "enrollments",
        sa.Column("id", sa.String(), primary_key=True, nullable=False),
        sa.Column("name", sa.String(), nullable=False),
        sa.Column("email", sa.String(), nullable=False),
        sa.Column("org", sa.String(), nullable=False),
        sa.Column("role", sa.String(), nullable=False),
        sa.Column("why", sa.String(), nullable=False),
        sa.Column(
            "status",
            postgresql.ENUM("pending", "approved", "rejected", name="enroll_status", create_type=False),
            nullable=False,
            server_default="pending",
        ),
        sa.Column("applied_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
    )

    op.drop_index("ix_members_auth_user_id", table_name="members")
    op.drop_index("ix_members_status", table_name="members")
    op.drop_column("members", "why")
    op.drop_column("members", "job_title")
    op.drop_column("members", "last_name")
    op.drop_column("members", "first_name")
    op.drop_column("members", "status")
    op.drop_column("members", "auth_user_id")
