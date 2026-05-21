from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from ..database import get_db
from ..models import Event, User
from ..dependencies import get_current_user
from typing import List
from datetime import datetime

router = APIRouter(prefix="/api/v1/events", tags=["events"])

@router.get("", response_model=List[dict]) # Use dict or proper schema if defined
async def get_events(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Event).order_by(Event.date.asc()))
    return result.scalars().all()

@router.get("/live", response_model=List[dict])
async def get_live_events(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Event).where(Event.isLive == True))
    return result.scalars().all()

@router.post("")
async def create_event(
    title: str,
    date: datetime,
    templeId: str,
    isLive: bool = False,
    streamUrl: str = None,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    if current_user.role not in ["SUPER_ADMIN", "TEMPLE_ADMIN"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    new_event = Event(
        title=title,
        date=date,
        templeId=templeId,
        isLive=isLive,
        streamUrl=streamUrl
    )
    db.add(new_event)
    await db.commit()
    await db.refresh(new_event)
    return new_event
