from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func
from sqlalchemy.orm import selectinload
from ..database import get_db
from ..models import User, Booking, Temple, Profile, Puja
from ..schemas import AdminStats, User as UserSchema, Temple as TempleSchema, Booking as BookingSchema, Puja as PujaSchema
from ..dependencies import get_admin_user
from typing import List

router = APIRouter(prefix="/api/v1/admin", tags=["admin"])

@router.get("/stats", response_model=AdminStats)
async def get_stats(db: AsyncSession = Depends(get_db), admin: User = Depends(get_admin_user)):
    user_count = await db.scalar(select(func.count(User.id)))
    booking_count = await db.scalar(select(func.count(Booking.id)))
    temple_count = await db.scalar(select(func.count(Temple.id)))
    pandit_count = await db.scalar(select(func.count(User.id)).where(User.role == "PANDIT"))
    
    recent_result = await db.execute(
        select(Booking)
        .options(
            selectinload(Booking.user).selectinload(User.profile).selectinload(Profile.availability),
            selectinload(Booking.pandit).selectinload(User.profile).selectinload(Profile.availability),
            selectinload(Booking.puja),
            selectinload(Booking.temple)
        )
        .order_by(Booking.date.desc())
        .limit(10)
    )
    recent_bookings = recent_result.scalars().all()

    return {
        "users": user_count,
        "bookings": booking_count,
        "temples": temple_count,
        "pandits": pandit_count,
        "recentBookings": recent_bookings
    }

@router.get("/users", response_model=List[UserSchema])
async def get_users(db: AsyncSession = Depends(get_db), admin: User = Depends(get_admin_user)):
    result = await db.execute(
        select(User)
        .where(User.role == "USER")
        .options(selectinload(User.profile).selectinload(Profile.availability))
    )
    return result.scalars().all()

@router.get("/pandits", response_model=List[UserSchema])
async def get_pandits(db: AsyncSession = Depends(get_db), admin: User = Depends(get_admin_user)):
    result = await db.execute(
        select(User)
        .where(User.role == "PANDIT")
        .options(selectinload(User.profile).selectinload(Profile.availability))
    )
    return result.scalars().all()

@router.get("/pandits/pending", response_model=List[UserSchema])
async def get_pending_pandits(db: AsyncSession = Depends(get_db), admin: User = Depends(get_admin_user)):
    result = await db.execute(
        select(User).where(User.role == "PANDIT")
        .join(Profile)
        .where(Profile.isVerified == False)
        .options(selectinload(User.profile).selectinload(Profile.availability))
    )
    return result.scalars().all()

@router.post("/pandits/{id}/approve")
async def approve_pandit(id: str, db: AsyncSession = Depends(get_db), admin: User = Depends(get_admin_user)):
    result = await db.execute(select(Profile).where(Profile.userId == id))
    profile = result.scalars().first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    profile.isVerified = True
    await db.commit()
    return {"message": "Pandit approved"}

@router.get("/bookings", response_model=List[BookingSchema])
async def get_all_bookings(db: AsyncSession = Depends(get_db), admin: User = Depends(get_admin_user)):
    result = await db.execute(
        select(Booking)
        .options(
            selectinload(Booking.user).selectinload(User.profile).selectinload(Profile.availability),
            selectinload(Booking.pandit).selectinload(User.profile).selectinload(Profile.availability),
            selectinload(Booking.puja),
            selectinload(Booking.temple)
        )
        .order_by(Booking.date.desc())
    )
    return result.scalars().all()

@router.get("/bookings/{id}", response_model=BookingSchema)
async def get_booking_detail(id: str, db: AsyncSession = Depends(get_db), admin: User = Depends(get_admin_user)):
    result = await db.execute(
        select(Booking)
        .where(Booking.id == id)
        .options(
            selectinload(Booking.user).selectinload(User.profile).selectinload(Profile.availability),
            selectinload(Booking.pandit).selectinload(User.profile).selectinload(Profile.availability),
            selectinload(Booking.puja),
            selectinload(Booking.temple)
        )
    )
    booking = result.scalars().first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    return booking

@router.get("/temples", response_model=List[TempleSchema])
async def get_all_temples(db: AsyncSession = Depends(get_db), admin: User = Depends(get_admin_user)):
    result = await db.execute(select(Temple).options(selectinload(Temple.pujas)))
    return result.scalars().all()

@router.post("/temples")
async def create_temple(
    name: str,
    category: str,
    description: str,
    location: str,
    images: str,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(get_admin_user)
):
    new_temple = Temple(
        name=name,
        category=category,
        description=description,
        location=location,
        images=images,
        adminId=admin.id
    )
    db.add(new_temple)
    await db.commit()
    await db.refresh(new_temple)
    return new_temple

@router.get("/pujas", response_model=List[PujaSchema])
async def get_all_pujas_admin(db: AsyncSession = Depends(get_db), admin: User = Depends(get_admin_user)):
    result = await db.execute(select(Puja).options(selectinload(Puja.temple)))
    return result.scalars().all()

@router.delete("/users/{id}")
async def delete_user(id: str, db: AsyncSession = Depends(get_db), admin: User = Depends(get_admin_user)):
    result = await db.execute(select(User).where(User.id == id))
    user = result.scalars().first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    await db.delete(user)
    await db.commit()
    return {"message": "User deleted"}

@router.delete("/pandits/{id}")
async def delete_pandit(id: str, db: AsyncSession = Depends(get_db), admin: User = Depends(get_admin_user)):
    result = await db.execute(select(User).where(User.id == id))
    user = result.scalars().first()
    if not user:
        raise HTTPException(status_code=404, detail="Pandit not found")
    await db.delete(user)
    await db.commit()
    return {"message": "Pandit deleted"}

@router.delete("/temples/{id}")
async def delete_temple(id: str, db: AsyncSession = Depends(get_db), admin: User = Depends(get_admin_user)):
    result = await db.execute(select(Temple).where(Temple.id == id))
    temple = result.scalars().first()
    if not temple:
        raise HTTPException(status_code=404, detail="Temple not found")
    await db.delete(temple)
    await db.commit()
    return {"message": "Temple deleted"}

@router.delete("/pujas/{id}")
async def delete_puja(id: str, db: AsyncSession = Depends(get_db), admin: User = Depends(get_admin_user)):
    result = await db.execute(select(Puja).where(Puja.id == id))
    puja = result.scalars().first()
    if not puja:
        raise HTTPException(status_code=404, detail="Puja not found")
    await db.delete(puja)
    await db.commit()
    return {"message": "Puja deleted"}

@router.delete("/bookings/{id}")
async def delete_booking(id: str, db: AsyncSession = Depends(get_db), admin: User = Depends(get_admin_user)):
    result = await db.execute(select(Booking).where(Booking.id == id))
    booking = result.scalars().first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    await db.delete(booking)
    await db.commit()
    return {"message": "Booking deleted"}

@router.post("/temples")
async def create_temple(
    name: str,
    category: str,
    description: str,
    location: str,
    images: str,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(get_admin_user)
):
    new_temple = Temple(
        name=name,
        category=category,
        description=description,
        location=location,
        images=images,
        adminId=admin.id
    )
    db.add(new_temple)
    await db.commit()
    await db.refresh(new_temple)
    return new_temple

@router.post("/pujas")
async def create_puja(
    title: str,
    description: str,
    duration: int,
    basePrice: float,
    templeId: str = None,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(get_admin_user)
):
    new_puja = Puja(
        title=title,
        description=description,
        duration=duration,
        basePrice=basePrice,
        templeId=templeId
    )
    db.add(new_puja)
    await db.commit()
    await db.refresh(new_puja)
    return new_puja
