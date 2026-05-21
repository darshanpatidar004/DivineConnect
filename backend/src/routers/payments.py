from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from ..database import get_db
from ..models import User, Booking
from ..dependencies import get_current_user

from ..schemas import PaymentInitiate
import urllib.parse

router = APIRouter(prefix="/api/v1/payments", tags=["payments"])

@router.post("/initiate")
async def initiate_payment(
    payment_in: PaymentInitiate, 
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Find the booking
    result = await db.execute(select(Booking).where(Booking.id == payment_in.bookingId))
    booking = result.scalars().first()
    
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
        
    if booking.userId != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized for this booking")

    # Keep booking in PENDING status for real UPI payment
    import asyncio
    
    payment_id = f"PAY-DIVINE-{booking.id[:4].upper()}-{int(asyncio.get_event_loop().time())}"
    
    # Update booking
    booking.status = "PENDING"
    booking.paymentId = payment_id
    await db.commit()

    # Generate UPI Intent URL
    upi_id = "8770962174@ybl"
    payee_name = urllib.parse.quote("DivineConnect")
    amount = f"{payment_in.amount:.2f}"
    transaction_note = urllib.parse.quote(f"Booking {booking.id[:8]}")
    
    upi_intent = f"upi://pay?pa={upi_id}&pn={payee_name}&tr={payment_id}&am={amount}&cu=INR&tn={transaction_note}"
    
    return {
        "message": "UPI Payment Initiated", 
        "transactionId": payment_id,
        "paymentId": payment_id,
        "bookingId": booking.id,
        "status": "success",
        "upiIntent": upi_intent,
        "url": f"/payment-status?txnId={payment_id}&bookingId={booking.id}"
    }

@router.post("/confirm-manual")
async def confirm_manual_payment(
    transactionId: str, 
    bookingId: str, 
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(Booking).where(Booking.id == bookingId))
    booking = result.scalars().first()
    if not booking or booking.paymentId != transactionId:
        raise HTTPException(status_code=404, detail="Invalid booking or transaction")
    
    if booking.userId != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")
        
    booking.status = "CONFIRMED"
    await db.commit()
    
    return {"success": True, "status": "success", "message": "Payment verified manually."}

@router.get("/status")
async def get_payment_status(transactionId: str, bookingId: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Booking).where(Booking.id == bookingId))
    booking = result.scalars().first()
    if not booking or booking.paymentId != transactionId:
        return {"success": False, "status": "failed"}
    return {"success": True, "status": "success", "booking": booking}
