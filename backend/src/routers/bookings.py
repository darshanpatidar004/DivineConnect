from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from ..database import get_db
from ..models import Booking, User, Profile
from ..schemas import BookingCreate, Booking as BookingSchema
from ..dependencies import get_current_user
from typing import List
import logging

router = APIRouter(prefix="/api/v1/bookings", tags=["bookings"])

@router.post("", response_model=BookingSchema)
async def create_booking(
    booking_in: BookingCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    try:
        new_booking = Booking(
            userId=current_user.id, # Always use the logged-in user's ID
            panditId=booking_in.panditId,
            pujaId=booking_in.pujaId,
            templeId=booking_in.templeId,
            date=booking_in.date,
            status="PENDING"
        )
        db.add(new_booking)
        await db.commit()
        
        # Fetch with relationships for serialization
        result = await db.execute(
            select(Booking)
            .where(Booking.id == new_booking.id)
            .options(
                selectinload(Booking.user).selectinload(User.profile).selectinload(Profile.availability),
                selectinload(Booking.pandit).selectinload(User.profile).selectinload(Profile.availability),
                selectinload(Booking.puja),
                selectinload(Booking.temple)
            )
        )
        return result.scalars().first()
    except Exception as e:
        await db.rollback()
        logging.error(f"Booking creation failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Booking failed: {str(e)}")

@router.get("/{userId}", response_model=List[BookingSchema])
async def get_user_bookings(
    userId: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Booking)
        .where(Booking.userId == userId)
        .options(
            selectinload(Booking.puja),
            selectinload(Booking.temple),
            selectinload(Booking.pandit).selectinload(User.profile).selectinload(Profile.availability)
        )
        .order_by(Booking.date.desc())
    )
    return result.scalars().all()

@router.patch("/{bookingId}/status")
async def update_booking_status(
    bookingId: str,
    status: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Verify user is authorized (Admin or the assigned Pandit)
    result = await db.execute(select(Booking).where(Booking.id == bookingId))
    booking = result.scalars().first()
    
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
        
    if current_user.role != "SUPER_ADMIN" and booking.panditId != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to update this booking")
        
    booking.status = status
    await db.commit()
    return {"message": f"Booking status updated to {status}", "booking": booking}
