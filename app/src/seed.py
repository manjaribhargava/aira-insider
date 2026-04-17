"""
Idempotent seed runner. Safe to run on every deploy.
Uses ON CONFLICT DO NOTHING so admin actions in production are never overwritten.
"""
import asyncio
from datetime import datetime

from sqlalchemy.dialects.postgresql import insert as pg_insert

from .db import AsyncSessionLocal
from .models import Badge, Enrollment, Member, MemberBadge, MemberMission, Mission
from .seed_data import BADGES, ENROLLMENTS, MEMBER_BADGES, MEMBER_MISSIONS, MEMBERS, MISSIONS


def _parse_ts(s: str) -> datetime:
    # handle trailing Z
    return datetime.fromisoformat(s.replace("Z", "+00:00"))


async def seed() -> None:
    async with AsyncSessionLocal() as session:
        # Members
        for row in MEMBERS:
            stmt = pg_insert(Member).values(
                id=row[0], name=row[1], email=row[2], org=row[3], role=row[4],
                jewel=row[5], avatar=row[6],
                xp_actions=row[7], xp_feedback=row[8], xp_streak=row[9],
                streak=row[10], joined_at=_parse_ts(row[11]),
            ).on_conflict_do_nothing(index_elements=["id"])
            await session.execute(stmt)

        # Badges
        for row in BADGES:
            stmt = pg_insert(Badge).values(
                id=row[0], name=row[1], description=row[2], icon=row[3],
                color=row[4], rarity=row[5], category=row[6], xp_value=row[7],
            ).on_conflict_do_nothing(index_elements=["id"])
            await session.execute(stmt)

        # Member-badges
        for member_id, badge_id in MEMBER_BADGES:
            stmt = pg_insert(MemberBadge).values(
                member_id=member_id, badge_id=badge_id,
            ).on_conflict_do_nothing(index_elements=["member_id", "badge_id"])
            await session.execute(stmt)

        # Missions
        for row in MISSIONS:
            stmt = pg_insert(Mission).values(
                id=row[0], title=row[1], description=row[2],
                xp_reward=row[3], total=row[4], pillar=row[5],
                deadline=row[6], active=row[7],
            ).on_conflict_do_nothing(index_elements=["id"])
            await session.execute(stmt)

        # Member-missions progress
        for member_id, mission_id, progress in MEMBER_MISSIONS:
            stmt = pg_insert(MemberMission).values(
                member_id=member_id, mission_id=mission_id, progress=progress,
            ).on_conflict_do_nothing(index_elements=["member_id", "mission_id"])
            await session.execute(stmt)

        # Enrollments (deterministic IDs so re-seed is a no-op)
        for row in ENROLLMENTS:
            stmt = pg_insert(Enrollment).values(
                id=row[0], name=row[1], email=row[2], org=row[3],
                role=row[4], why=row[5], status=row[6],
                applied_at=_parse_ts(row[7]),
            ).on_conflict_do_nothing(index_elements=["id"])
            await session.execute(stmt)

        await session.commit()
    print(f"[seed] done — {len(MEMBERS)} members, {len(BADGES)} badges, "
          f"{len(MEMBER_BADGES)} member_badges, {len(MISSIONS)} missions, "
          f"{len(MEMBER_MISSIONS)} member_missions, {len(ENROLLMENTS)} enrollments.")


if __name__ == "__main__":
    asyncio.run(seed())
