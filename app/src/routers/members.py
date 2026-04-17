from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert as pg_insert
from sqlalchemy.ext.asyncio import AsyncSession

from ..db import get_session
from ..models import Badge, Member, MemberBadge
from ..schemas import MemberBadgeAdd, MemberOut, MemberRoleUpdate, XPBreakdown

router = APIRouter(prefix="/members", tags=["members"])


def _to_member_out(m: Member) -> MemberOut:
    """Build the nested response shape from a Member ORM instance (with .badges preloaded)."""
    return MemberOut(
        id=m.id,
        name=m.name,
        email=m.email,
        org=m.org,
        role=m.role,
        jewel=m.jewel,
        avatar=m.avatar,
        xp=XPBreakdown(actions=m.xp_actions, feedback=m.xp_feedback, streak=m.xp_streak),
        streak=m.streak,
        joined=m.joined_at,
        unlockedBadges=[b.id for b in m.badges],
    )


@router.get("", response_model=List[MemberOut])
async def list_members(session: AsyncSession = Depends(get_session)):
    result = await session.execute(select(Member).order_by(Member.id))
    members = result.scalars().unique().all()
    return [_to_member_out(m) for m in members]


@router.get("/{member_id}", response_model=MemberOut)
async def get_member(member_id: str, session: AsyncSession = Depends(get_session)):
    result = await session.execute(select(Member).where(Member.id == member_id))
    member = result.scalars().unique().first()
    if not member:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Member not found")
    return _to_member_out(member)


@router.patch("/{member_id}/role", response_model=MemberOut)
async def update_role(
    member_id: str,
    payload: MemberRoleUpdate,
    session: AsyncSession = Depends(get_session),
):
    result = await session.execute(select(Member).where(Member.id == member_id))
    member = result.scalars().unique().first()
    if not member:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Member not found")
    member.role = payload.role
    await session.commit()
    await session.refresh(member)
    return _to_member_out(member)


@router.post("/{member_id}/badges", response_model=MemberOut)
async def unlock_badge(
    member_id: str,
    payload: MemberBadgeAdd,
    session: AsyncSession = Depends(get_session),
):
    # Verify member + badge exist
    member_res = await session.execute(select(Member).where(Member.id == member_id))
    member = member_res.scalars().unique().first()
    if not member:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Member not found")

    badge_res = await session.execute(select(Badge).where(Badge.id == payload.badgeId))
    if not badge_res.scalars().first():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Badge not found")

    # Idempotent insert
    stmt = pg_insert(MemberBadge).values(
        member_id=member_id, badge_id=payload.badgeId,
    ).on_conflict_do_nothing(index_elements=["member_id", "badge_id"])
    await session.execute(stmt)
    await session.commit()

    # Re-fetch with refreshed badges relationship
    refreshed = await session.execute(select(Member).where(Member.id == member_id))
    return _to_member_out(refreshed.scalars().unique().first())
