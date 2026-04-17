from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..db import get_session
from ..models import Enrollment
from ..schemas import EnrollmentCreate, EnrollmentOut, EnrollmentStatusUpdate

router = APIRouter(prefix="/enrollments", tags=["enrollments"])


@router.get("", response_model=List[EnrollmentOut])
async def list_enrollments(session: AsyncSession = Depends(get_session)):
    result = await session.execute(
        select(Enrollment).order_by(Enrollment.applied_at.desc())
    )
    return result.scalars().all()


@router.post("", response_model=EnrollmentOut, status_code=status.HTTP_201_CREATED)
async def create_enrollment(
    payload: EnrollmentCreate,
    session: AsyncSession = Depends(get_session),
):
    new = Enrollment(
        name=payload.name,
        email=payload.email,
        org=payload.org,
        role=payload.role,
        why=payload.why,
    )
    session.add(new)
    await session.commit()
    await session.refresh(new)
    return new


@router.patch("/{enrollment_id}/status", response_model=EnrollmentOut)
async def update_status(
    enrollment_id: str,
    payload: EnrollmentStatusUpdate,
    session: AsyncSession = Depends(get_session),
):
    result = await session.execute(
        select(Enrollment).where(Enrollment.id == enrollment_id)
    )
    enrollment = result.scalars().first()
    if not enrollment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Enrollment not found"
        )
    enrollment.status = payload.status
    await session.commit()
    await session.refresh(enrollment)
    return enrollment
