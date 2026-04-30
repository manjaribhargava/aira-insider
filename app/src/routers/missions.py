from typing import List, Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..auth import require_active_member
from ..db import get_session
from ..models import Member, MemberMission, Mission
from ..schemas import MissionOut

router = APIRouter(prefix="/missions", tags=["missions"])


@router.get("", response_model=List[MissionOut])
async def list_missions(
    memberId: Optional[str] = Query(default=None),
    session: AsyncSession = Depends(get_session),
    _: Member = Depends(require_active_member),
):
    missions_result = await session.execute(select(Mission).order_by(Mission.id))
    missions = missions_result.scalars().all()

    progress_map: dict[str, int] = {}
    if memberId:
        progress_result = await session.execute(
            select(MemberMission).where(MemberMission.member_id == memberId)
        )
        for mm in progress_result.scalars().all():
            progress_map[mm.mission_id] = mm.progress

    out: List[MissionOut] = []
    for m in missions:
        out.append(MissionOut(
            id=m.id,
            title=m.title,
            description=m.description,
            xpReward=m.xp_reward,
            progress=progress_map.get(m.id, 0),
            total=m.total,
            pillar=m.pillar,
            deadline=m.deadline,
            active=m.active,
        ))
    return out
