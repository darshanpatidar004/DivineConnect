import asyncio
from sqlalchemy.ext.asyncio import AsyncSession
from src.database import AsyncSessionLocal
from src.models import User, Profile, Schedule
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

async def seed_test_pandit():
    async with AsyncSessionLocal() as db:
        # Check if pandit exists
        from sqlalchemy.future import select
        res = await db.execute(select(User).where(User.email == "testpandit1rupee@divineconnect.com"))
        existing_user = res.scalars().first()
        if existing_user:
            print("Pandit already exists.")
            return

        # Create user
        hashed_password = "$2b$12$L8qM1/n3O/iO13C1dC2RfeYvL/7zW.D7U1t0H6W1E9sWv4eK4B8u6" # Hardcoded "password123" hash
        new_user = User(
            email="testpandit1rupee@divineconnect.com",
            password=hashed_password,
            name="Acharya Test (1 Rupee)",
            role="PANDIT",
            phone="8770962174"
        )
        db.add(new_user)
        await db.commit()
        await db.refresh(new_user)

        # Create Profile
        new_profile = Profile(
            userId=new_user.id,
            expertise="Vedic Astrology, Marriage Puja",
            languages="Hindi, English, Sanskrit",
            bio="Test pandit created for real 1 rupee UPI testing.",
            hourlyRate=1.0,
            appointmentFee=1.0,
            isVerified=True,
            experience=15,
            qualification="Shastri, Sampurnanand Sanskrit University",
            achievements="Gold Medalist in Jyotish",
            lineage="Bhargava Gotra",
            phoneNumber="8770962174",
            avatarUrl="https://images.unsplash.com/photo-1590858712613-2ab4845ed3b1?auto=format&fit=crop&q=80&w=400&h=400"
        )
        db.add(new_profile)
        
        # Create Schedule
        for i in range(7):
            db.add(Schedule(profileId=new_profile.id, dayOfWeek=i, startTime="08:00", endTime="20:00"))
        
        await db.commit()
        print("Successfully created Acharya Test (1 Rupee) Pandit!")

if __name__ == "__main__":
    asyncio.run(seed_test_pandit())
