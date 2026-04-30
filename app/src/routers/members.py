from typing import List
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert as pg_insert
from sqlalchemy.ext.asyncio import AsyncSession

from ..auth import (
    ALLOWED_EMAIL_DOMAIN,
    BOOTSTRAP_ADMIN_EMAILS,
    get_current_claims,
    get_current_member,
    require_active_member,
    require_admin,
)
from ..db import get_session
from ..models import Badge, Member, MemberBadge, MemberRole
from ..schemas import (
    MemberBadgeAdd,
    MemberCreate,
    MemberOut,
    MemberRoleUpdate,
    MemberStatusUpdate,
    XPBreakdown,
)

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
        status=m.status,
        authUserId=m.auth_user_id,
        firstName=m.first_name,
        lastName=m.last_name,
        jobTitle=m.job_title,
        why=m.why,
    )


# ── Auth-dependent endpoints ──────────────────────────────────


@router.get("/me", response_model=MemberOut)
async def get_me(
    claims: dict = Depends(get_current_claims),
    session: AsyncSession = Depends(get_session),
):
    """Return the caller's member row. 404 if they haven't completed signup yet."""
    sub = claims.get("sub")
    if not sub:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
    try:
        auth_user_id = UUID(sub)
    except ValueError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid sub claim")

    result = await session.execute(select(Member).where(Member.auth_user_id == auth_user_id))
    member = result.scalars().unique().first()
    if not member:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="No member row for this auth user."
        )
    return _to_member_out(member)


@router.post("/signup", response_model=MemberOut, status_code=status.HTTP_201_CREATED)
async def signup(
    payload: MemberCreate,
    claims: dict = Depends(get_current_claims),
    session: AsyncSession = Depends(get_session),
):
    """
    Create this user's member row after Google OAuth.
    Idempotent: if a row already exists for auth_user_id, return it.
    Domain-restricted: only @capillarytech.com emails allowed.
    """
    email = (claims.get("email") or "").lower().strip()
    if not email:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Token missing email")
    if email.split("@")[-1] != ALLOWED_EMAIL_DOMAIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Only @{ALLOWED_EMAIL_DOMAIN} emails are allowed.",
        )

    sub = claims.get("sub")
    try:
        auth_user_id = UUID(sub)
    except (TypeError, ValueError):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid sub claim")

    # Check if already exists (idempotent)
    existing = await session.execute(select(Member).where(Member.auth_user_id == auth_user_id))
    existing_row = existing.scalars().unique().first()
    if existing_row:
        return _to_member_out(existing_row)

    # Compute role + status based on bootstrap admin list
    is_bootstrap = email in BOOTSTRAP_ADMIN_EMAILS
    member_role = MemberRole.admin if is_bootstrap else MemberRole.member
    member_status = "active" if is_bootstrap else "pending"

    first = payload.firstName.strip()
    last = payload.lastName.strip()
    full_name = f"{first} {last}".strip()
    avatar = (first[:1] + last[:1]).upper() if (first or last) else email[:2].upper()

    new_member = Member(
        id=str(auth_user_id),
        auth_user_id=auth_user_id,
        name=full_name,
        email=email,
        org="Capillary Technologies",
        role=member_role,
        status=member_status,
        first_name=first,
        last_name=last,
        job_title=payload.jobTitle.strip(),
        why=payload.why.strip(),
        avatar=avatar,
    )
    session.add(new_member)
    try:
        await session.commit()
    except Exception:
        # Race: another request inserted first. Fetch and return that row.
        await session.rollback()
        refetch = await session.execute(select(Member).where(Member.auth_user_id == auth_user_id))
        winner = refetch.scalars().unique().first()
        if winner:
            return _to_member_out(winner)
        raise

    # Reload with badges relationship populated (will be empty array)
    reloaded = await session.execute(select(Member).where(Member.id == new_member.id))
    return _to_member_out(reloaded.scalars().unique().first())


# ── Admin endpoints (guards added in Phase 4) ─────────────────


@router.get("/pending", response_model=List[MemberOut])
async def list_pending(
    session: AsyncSession = Depends(get_session),
    _: Member = Depends(require_admin),
):
    """Members awaiting admin approval."""
    result = await session.execute(
        select(Member).where(Member.status == "pending").order_by(Member.joined_at.desc())
    )
    return [_to_member_out(m) for m in result.scalars().unique().all()]


# ── Existing endpoints (guards added in Phase 4) ──────────────


@router.get("", response_model=List[MemberOut])
async def list_members(
    session: AsyncSession = Depends(get_session),
    _: Member = Depends(require_active_member),
):
    """Active members only — pending/rejected users aren't shown on the leaderboard."""
    result = await session.execute(
        select(Member).where(Member.status == "active").order_by(Member.id)
    )
    members = result.scalars().unique().all()
    return [_to_member_out(m) for m in members]


@router.get("/{member_id}", response_model=MemberOut)
async def get_member(
    member_id: str,
    session: AsyncSession = Depends(get_session),
    _: Member = Depends(require_active_member),
):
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
    _: Member = Depends(require_admin),
):
    result = await session.execute(select(Member).where(Member.id == member_id))
    member = result.scalars().unique().first()
    if not member:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Member not found")
    member.role = payload.role
    await session.commit()
    await session.refresh(member)
    return _to_member_out(member)


@router.patch("/{member_id}/status", response_model=MemberOut)
async def update_status(
    member_id: str,
    payload: MemberStatusUpdate,
    session: AsyncSession = Depends(get_session),
    _: Member = Depends(require_admin),
):
    """Admin approves or rejects a pending member."""
    result = await session.execute(select(Member).where(Member.id == member_id))
    member = result.scalars().unique().first()
    if not member:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Member not found")
    member.status = payload.status
    await session.commit()
    await session.refresh(member)
    return _to_member_out(member)


@router.delete("/{member_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_member(
    member_id: str,
    session: AsyncSession = Depends(get_session),
    current_admin: Member = Depends(require_admin),
):
    """Admin deletes a member (seed row cleanup). CASCADE wipes member_badges and member_missions."""
    if member_id == current_admin.id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Cannot delete yourself")
    result = await session.execute(select(Member).where(Member.id == member_id))
    member = result.scalars().unique().first()
    if not member:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Member not found")
    await session.delete(member)
    await session.commit()


@router.post("/{member_id}/badges", response_model=MemberOut)
async def unlock_badge(
    member_id: str,
    payload: MemberBadgeAdd,
    session: AsyncSession = Depends(get_session),
    _: Member = Depends(require_active_member),
):
    member_res = await session.execute(select(Member).where(Member.id == member_id))
    member = member_res.scalars().unique().first()
    if not member:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Member not found")

    badge_res = await session.execute(select(Badge).where(Badge.id == payload.badgeId))
    if not badge_res.scalars().first():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Badge not found")

    stmt = pg_insert(MemberBadge).values(
        member_id=member_id, badge_id=payload.badgeId,
    ).on_conflict_do_nothing(index_elements=["member_id", "badge_id"])
    await session.execute(stmt)
    await session.commit()

    refreshed = await session.execute(select(Member).where(Member.id == member_id))
    return _to_member_out(refreshed.scalars().unique().first())
