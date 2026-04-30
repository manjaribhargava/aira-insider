from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..auth import require_active_member
from ..db import get_session
from ..models import Badge, Member
from ..schemas import BadgeOut

router = APIRouter(prefix="/badges", tags=["badges"])


@router.get("", response_model=List[BadgeOut])
async def list_badges(
    session: AsyncSession = Depends(get_session),
    _: Member = Depends(require_active_member),
):
    result = await session.execute(select(Badge).order_by(Badge.id))
    return result.scalars().all()
