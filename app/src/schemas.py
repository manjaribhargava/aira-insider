from datetime import datetime
from typing import List

from pydantic import BaseModel, ConfigDict, Field

from .models import EnrollStatus, JewelType, MemberRole, PillarType, RarityType


# ── Nested XP block to match existing frontend shape ───────────

class XPBreakdown(BaseModel):
    actions: int
    feedback: int
    streak: int


# ── Members ────────────────────────────────────────────────────

class MemberOut(BaseModel):
    """Shape mirrors existing frontend: nested xp, unlockedBadges as string IDs."""
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

    id: str
    name: str
    email: str
    org: str
    role: MemberRole
    jewel: JewelType
    avatar: str
    xp: XPBreakdown
    streak: int
    joined: datetime = Field(alias="joined_at")
    unlockedBadges: List[str] = Field(default_factory=list)


class MemberRoleUpdate(BaseModel):
    role: MemberRole


class MemberBadgeAdd(BaseModel):
    badgeId: str


# ── Badges ─────────────────────────────────────────────────────

class BadgeOut(BaseModel):
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

    id: str
    name: str
    description: str
    icon: str
    color: JewelType
    rarity: RarityType
    category: str
    xpValue: int = Field(alias="xp_value")


# ── Missions ───────────────────────────────────────────────────

class MissionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

    id: str
    title: str
    description: str
    xpReward: int = Field(alias="xp_reward")
    progress: int = 0
    total: int
    pillar: PillarType
    deadline: str
    active: bool


# ── Enrollments ────────────────────────────────────────────────

class EnrollmentCreate(BaseModel):
    name: str
    email: str
    org: str
    role: str
    why: str


class EnrollmentStatusUpdate(BaseModel):
    status: EnrollStatus


class EnrollmentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

    id: str
    name: str
    email: str
    org: str
    role: str
    why: str
    status: EnrollStatus
    appliedAt: datetime = Field(alias="applied_at")
