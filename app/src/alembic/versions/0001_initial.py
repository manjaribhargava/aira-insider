"""initial schema

Revision ID: 0001
Revises:
Create Date: 2026-04-17 00:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


revision: str = "0001"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Create enum types idempotently with DO blocks.
    # Postgres has no CREATE TYPE IF NOT EXISTS, so we swallow duplicate_object errors.
    op.execute("""
        DO $$ BEGIN
            CREATE TYPE member_role AS ENUM ('admin', 'member');
        EXCEPTION WHEN duplicate_object THEN null; END $$;
    """)
    op.execute("""
        DO $$ BEGIN
            CREATE TYPE jewel_type AS ENUM ('amethyst', 'sapphire', 'emerald', 'topaz', 'ruby');
        EXCEPTION WHEN duplicate_object THEN null; END $$;
    """)
    op.execute("""
        DO $$ BEGIN
            CREATE TYPE rarity_type AS ENUM ('common', 'uncommon', 'rare', 'epic', 'legendary');
        EXCEPTION WHEN duplicate_object THEN null; END $$;
    """)
    op.execute("""
        DO $$ BEGIN
            CREATE TYPE pillar_type AS ENUM ('actions', 'feedback', 'streak');
        EXCEPTION WHEN duplicate_object THEN null; END $$;
    """)
    op.execute("""
        DO $$ BEGIN
            CREATE TYPE enroll_status AS ENUM ('pending', 'approved', 'rejected');
        EXCEPTION WHEN duplicate_object THEN null; END $$;
    """)

    # members
    op.create_table(
        "members",
        sa.Column("id", sa.String(), primary_key=True, nullable=False),
        sa.Column("name", sa.String(), nullable=False),
        sa.Column("email", sa.String(), nullable=False, unique=True),
        sa.Column("org", sa.String(), nullable=False),
        sa.Column(
            "role",
            postgresql.ENUM("admin", "member", name="member_role", create_type=False),
            nullable=False,
            server_default="member",
        ),
        sa.Column(
            "jewel",
            postgresql.ENUM("amethyst", "sapphire", "emerald", "topaz", "ruby", name="jewel_type", create_type=False),
            nullable=False,
            server_default="amethyst",
        ),
        sa.Column("avatar", sa.String(), nullable=False),
        sa.Column("xp_actions", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("xp_feedback", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("xp_streak", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("streak", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("joined_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
    )

    # badges
    op.create_table(
        "badges",
        sa.Column("id", sa.String(), primary_key=True, nullable=False),
        sa.Column("name", sa.String(), nullable=False),
        sa.Column("description", sa.String(), nullable=False),
        sa.Column("icon", sa.String(), nullable=False),
        sa.Column(
            "color",
            postgresql.ENUM("amethyst", "sapphire", "emerald", "topaz", "ruby", name="jewel_type", create_type=False),
            nullable=False,
        ),
        sa.Column(
            "rarity",
            postgresql.ENUM("common", "uncommon", "rare", "epic", "legendary", name="rarity_type", create_type=False),
            nullable=False,
        ),
        sa.Column("category", sa.String(), nullable=False),
        sa.Column("xp_value", sa.Integer(), nullable=False, server_default="0"),
    )

    # member_badges
    op.create_table(
        "member_badges",
        sa.Column("member_id", sa.String(), nullable=False),
        sa.Column("badge_id", sa.String(), nullable=False),
        sa.Column("unlocked_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.PrimaryKeyConstraint("member_id", "badge_id"),
        sa.ForeignKeyConstraint(["member_id"], ["members.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["badge_id"], ["badges.id"], ondelete="CASCADE"),
    )

    # missions
    op.create_table(
        "missions",
        sa.Column("id", sa.String(), primary_key=True, nullable=False),
        sa.Column("title", sa.String(), nullable=False),
        sa.Column("description", sa.String(), nullable=False),
        sa.Column("xp_reward", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("total", sa.Integer(), nullable=False, server_default="1"),
        sa.Column(
            "pillar",
            postgresql.ENUM("actions", "feedback", "streak", name="pillar_type", create_type=False),
            nullable=False,
        ),
        sa.Column("deadline", sa.String(), nullable=False),
        sa.Column("active", sa.Boolean(), nullable=False, server_default=sa.false()),
    )

    # member_missions
    op.create_table(
        "member_missions",
        sa.Column("member_id", sa.String(), nullable=False),
        sa.Column("mission_id", sa.String(), nullable=False),
        sa.Column("progress", sa.Integer(), nullable=False, server_default="0"),
        sa.PrimaryKeyConstraint("member_id", "mission_id"),
        sa.ForeignKeyConstraint(["member_id"], ["members.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["mission_id"], ["missions.id"], ondelete="CASCADE"),
    )

    # enrollments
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


def downgrade() -> None:
    op.drop_table("enrollments")
    op.drop_table("member_missions")
    op.drop_table("missions")
    op.drop_table("member_badges")
    op.drop_table("badges")
    op.drop_table("members")
    op.execute("DROP TYPE IF EXISTS enroll_status")
    op.execute("DROP TYPE IF EXISTS pillar_type")
    op.execute("DROP TYPE IF EXISTS rarity_type")
    op.execute("DROP TYPE IF EXISTS jewel_type")
    op.execute("DROP TYPE IF EXISTS member_role")
