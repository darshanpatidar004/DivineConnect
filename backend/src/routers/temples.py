from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from ..database import get_db
from ..models import Temple, User, Profile, Booking
from ..schemas import Temple as TempleSchema, User as UserSchema
from typing import List
from ..dependencies import get_current_user

router = APIRouter(prefix="/api/v1", tags=["temples", "pandits"])

@router.get("/temples", response_model=List[TempleSchema])
async def get_temples(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Temple).options(selectinload(Temple.pujas)))
    return result.scalars().all()

@router.get("/temples/{id}", response_model=TempleSchema)
async def get_temple(id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Temple).where(Temple.id == id).options(selectinload(Temple.pujas))
    )
    temple = result.scalars().first()
    if not temple:
        raise HTTPException(status_code=404, detail="Temple not found")
    return temple

@router.get("/temples/pujas/all")
async def get_all_pujas(db: AsyncSession = Depends(get_db)):
    from ..models import Puja
    result = await db.execute(select(Puja).options(selectinload(Puja.temple)))
    return result.scalars().all()

@router.get("/pandits", response_model=List[UserSchema])
async def get_pandits(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(User).where(User.role == "PANDIT")
        .join(Profile)
        .where(Profile.isVerified == True)
        .options(selectinload(User.profile).selectinload(Profile.availability))
    )
    users = result.scalars().all()
    # Mask phone numbers in the list view
    for u in users:
        if u.profile:
            u.profile.phoneNumber = None
    return users

@router.get("/pandits/{id}", response_model=UserSchema)
async def get_pandit(id: str, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    result = await db.execute(
        select(User).where(User.id == id).options(selectinload(User.profile).selectinload(Profile.availability))
    )
    user = result.scalars().first()
    if not user:
        raise HTTPException(status_code=404, detail="Pandit not found")
    
    # Logic to show phone number only if:
    # 1. User is the pandit themselves
    # 2. User has a CONFIRMED booking with this pandit
    if user.id != current_user.id:
        booking_check = await db.execute(
            select(Booking).where(Booking.userId == current_user.id, Booking.panditId == user.id, Booking.status == "CONFIRMED")
        )
        if not booking_check.scalars().first():
            if user.profile:
                user.profile.phoneNumber = None
                
    return user

@router.get("/pandits/{id}/availability")
async def get_pandit_availability(id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Profile).where(Profile.userId == id).options(selectinload(Profile.availability))
    )
    profile = result.scalars().first()
    if not profile:
        raise HTTPException(status_code=404, detail="Pandit profile not found")
    return profile.availability
