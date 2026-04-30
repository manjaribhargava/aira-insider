import enum
import uuid
from datetime import datetime
from typing import Optional

from sqlalchemy import Boolean, DateTime, Enum, ForeignKey, Integer, String, func
from sqlalchemy.dialects.postgresql import UUID as PGUUID
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


class Base(DeclarativeBase):
    pass


class MemberRole(str, enum.Enum):
    admin = "admin"
    member = "member"


class JewelType(str, enum.Enum):
    amethyst = "amethyst"
    sapphire = "sapphire"
    emerald = "emerald"
    topaz = "topaz"
    ruby = "ruby"


class RarityType(str, enum.Enum):
    common = "common"
    uncommon = "uncommon"
    rare = "rare"
    epic = "epic"
    legendary = "legendary"


class PillarType(str, enum.Enum):
    actions = "actions"
    feedback = "feedback"
    streak = "streak"


# Reusable Enum SQL types — JewelType is used by two tables; the first usage
# creates the Postgres type, the second references it without re-creating.
_member_role_enum = Enum(MemberRole, name="member_role")
_jewel_enum_create = Enum(JewelType, name="jewel_type")
_jewel_enum_reuse = Enum(JewelType, name="jewel_type", create_type=False)
_rarity_enum = Enum(RarityType, name="rarity_type")
_pillar_enum = Enum(PillarType, name="pillar_type")


# Member status — stored as plain TEXT (not a Postgres ENUM) for easier evolution.
MEMBER_STATUSES = ("pending", "active", "rejected")


class Member(Base):
    __tablename__ = "members"

    id: Mapped[str] = mapped_column(String, primary_key=True)
    name: Mapped[str] = mapped_column(String, nullable=False)
    email: Mapped[str] = mapped_column(String, nullable=False, unique=True)
    org: Mapped[str] = mapped_column(String, nullable=False)
    role: Mapped[MemberRole] = mapped_column(_member_role_enum, nullable=False, default=MemberRole.member)
    jewel: Mapped[JewelType] = mapped_column(_jewel_enum_create, nullable=False, default=JewelType.amethyst)
    avatar: Mapped[str] = mapped_column(String, nullable=False)
    xp_actions: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    xp_feedback: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    xp_streak: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    streak: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    joined_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )

    # Auth + signup fields (added in 0002_auth migration)
    auth_user_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        PGUUID(as_uuid=True), nullable=True, unique=True
    )
    status: Mapped[str] = mapped_column(String, nullable=False, default="pending")
    first_name: Mapped[Optional[str]] = mapped_column(String, nullable=True)
    last_name: Mapped[Optional[str]] = mapped_column(String, nullable=True)
    job_title: Mapped[Optional[str]] = mapped_column(String, nullable=True)
    why: Mapped[Optional[str]] = mapped_column(String, nullable=True)

    badges: Mapped[list["Badge"]] = relationship(
        secondary="member_badges", lazy="selectin", viewonly=True
    )


class Badge(Base):
    __tablename__ = "badges"

    id: Mapped[str] = mapped_column(String, primary_key=True)
    name: Mapped[str] = mapped_column(String, nullable=False)
    description: Mapped[str] = mapped_column(String, nullable=False)
    icon: Mapped[str] = mapped_column(String, nullable=False)
    color: Mapped[JewelType] = mapped_column(_jewel_enum_reuse, nullable=False)
    rarity: Mapped[RarityType] = mapped_column(_rarity_enum, nullable=False)
    category: Mapped[str] = mapped_column(String, nullable=False)
    xp_value: Mapped[int] = mapped_column(Integer, nullable=False, default=0)


class MemberBadge(Base):
    __tablename__ = "member_badges"

    member_id: Mapped[str] = mapped_column(
        ForeignKey("members.id", ondelete="CASCADE"), primary_key=True
    )
    badge_id: Mapped[str] = mapped_column(
        ForeignKey("badges.id", ondelete="CASCADE"), primary_key=True
    )
    unlocked_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )


class Mission(Base):
    __tablename__ = "missions"

    id: Mapped[str] = mapped_column(String, primary_key=True)
    title: Mapped[str] = mapped_column(String, nullable=False)
    description: Mapped[str] = mapped_column(String, nullable=False)
    xp_reward: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    total: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    pillar: Mapped[PillarType] = mapped_column(_pillar_enum, nullable=False)
    deadline: Mapped[str] = mapped_column(String, nullable=False)
    active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)


class MemberMission(Base):
    __tablename__ = "member_missions"

    member_id: Mapped[str] = mapped_column(
        ForeignKey("members.id", ondelete="CASCADE"), primary_key=True
    )
    mission_id: Mapped[str] = mapped_column(
        ForeignKey("missions.id", ondelete="CASCADE"), primary_key=True
    )
    progress: Mapped[int] = mapped_column(Integer, nullable=False, default=0)


