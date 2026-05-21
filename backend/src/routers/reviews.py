from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from ..database import get_db
from ..models import Review, User
from ..schemas import ReviewCreate, Review as ReviewSchema
from ..dependencies import get_current_user
from typing import List

router = APIRouter(prefix="/api/v1/reviews", tags=["reviews"])

@router.post("", response_model=ReviewSchema)
async def create_review(
    review_in: ReviewCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    new_review = Review(
        userId=current_user.id,
        templeId=review_in.templeId,
        panditId=review_in.panditId,
        rating=review_in.rating,
        comment=review_in.comment
    )
    db.add(new_review)
    await db.commit()
    await db.refresh(new_review)
    return new_review

@router.get("/temple/{temple_id}", response_model=List[ReviewSchema])
async def get_temple_reviews(temple_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Review)
        .where(Review.templeId == temple_id)
        .options(selectinload(Review.user))
        .order_by(Review.createdAt.desc())
    )
    return result.scalars().all()

@router.get("/pandit/{pandit_id}", response_model=List[ReviewSchema])
async def get_pandit_reviews(pandit_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Review)
        .where(Review.panditId == pandit_id)
        .options(selectinload(Review.user))
        .order_by(Review.createdAt.desc())
    )
    return result.scalars().all()
