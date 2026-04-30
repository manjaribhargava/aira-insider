from datetime import datetime
from typing import List, Literal, Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from .models import JewelType, MemberRole, PillarType, RarityType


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
    # New auth-era fields
    status: str
    authUserId: Optional[UUID] = Field(default=None, alias="auth_user_id")
    firstName: Optional[str] = Field(default=None, alias="first_name")
    lastName: Optional[str] = Field(default=None, alias="last_name")
    jobTitle: Optional[str] = Field(default=None, alias="job_title")
    why: Optional[str] = None


class MemberRoleUpdate(BaseModel):
    role: MemberRole


class MemberBadgeAdd(BaseModel):
    badgeId: str


class MemberCreate(BaseModel):
    """Posted to /members/signup after Google OAuth. Email comes from the JWT, not the body."""
    firstName: str
    lastName: str
    jobTitle: str
    why: str


class MemberStatusUpdate(BaseModel):
    status: Literal["active", "rejected"]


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
