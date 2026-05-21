import asyncio
from src.database import AsyncSessionLocal, engine, Base
from src.models import User, Temple, Puja, Profile, Review, Event, Schedule
from src.auth import get_password_hash
from datetime import datetime, timedelta

async def seed():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as db:
        # Create Super Admin
        admin = User(
            email="admin@divineconnect.com",
            password=get_password_hash("admin123"),
            name="Super Admin",
            role="SUPER_ADMIN"
        )
        db.add(admin)
        
        # Create Temples
        temples_data = [
            {
                "name": "Sri Somnath Jyotirlinga",
                "category": "Jyotirlinga",
                "description": "The first among the twelve Aadi Jyotirlinga shrines of Shiva.",
                "location": "Prabhas Patan, Gujarat",
                "images": "https://images.unsplash.com/photo-1590766948561-f30651b24d71",
            },
            {
                "name": "Kedarnath Temple",
                "category": "Jyotirlinga",
                "description": "A Hindu temple dedicated to Lord Shiva, located on the Garhwal Himalayan range near the Mandakini river.",
                "location": "Kedarnath, Uttarakhand",
                "images": "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23",
            },
            {
                "name": "Meenakshi Amman Temple",
                "category": "Ancient",
                "description": "A historic Hindu temple located on the southern bank of the Vaigai River in the temple city of Madurai.",
                "location": "Madurai, Tamil Nadu",
                "images": "https://images.unsplash.com/photo-160564942838d-7589947dca6d",
            },
            {
                "name": "Golden Temple",
                "category": "Spiritual",
                "description": "The preeminent spiritual site of Sikhism, famous for its full golden dome.",
                "location": "Amritsar, Punjab",
                "images": "https://images.unsplash.com/photo-1588096344356-9b646067f920",
            },
            {
                "name": "Varanasi Vishwanath",
                "category": "Jyotirlinga",
                "description": "One of the most famous Hindu temples dedicated to Lord Shiva, located in the ancient city of Varanasi.",
                "location": "Varanasi, Uttar Pradesh",
                "images": "https://images.unsplash.com/photo-1561361513-2d000a50f0dc",
            }
        ]

        temples = []
        for t_data in temples_data:
            t = Temple(**t_data, adminId="admin")
            db.add(t)
            temples.append(t)
        
        await db.flush()

        # Create Pujas for each temple
        for t in temples:
            pujas = [
                Puja(title=f"Morning Aarti at {t.name}", description="Daily morning prayer", duration=30, basePrice=251.0, templeId=t.id),
                Puja(title=f"Special Puja at {t.name}", description="Detailed ritual for blessings", duration=90, basePrice=1101.0, templeId=t.id)
            ]
            db.add_all(pujas)

        # Create multiple Pandits
        pandits_data = [
            {
                "email": "shastri@example.com",
                "name": "Shastri Ji",
                "expertise": "Vedic Astrology, Havan",
                "languages": "Hindi, Sanskrit",
                "bio": "Renowned scholar with 20 years of experience in Vedic rituals.",
                "rate": 1000.0
            },
            {
                "email": "mishra@example.com",
                "name": "Pandit Mishra",
                "expertise": "Marriage Rituals, Griha Pravesh",
                "languages": "Hindi, English",
                "bio": "Specialist in traditional family ceremonies and house-warming pujas.",
                "rate": 1500.0
            },
            {
                "email": "iyer@example.com",
                "name": "Iyer Swami",
                "expertise": "South Indian Rituals, Vedic Chanting",
                "languages": "Tamil, Sanskrit, Hindi",
                "bio": "Expert in Agamic traditions and complex Vedic chants.",
                "rate": 1200.0
            }
        ]

        for p_data in pandits_data:
            p_user = User(
                email=p_data["email"],
                password=get_password_hash("pandit123"),
                name=p_data["name"],
                role="PANDIT"
            )
            db.add(p_user)
            await db.flush()

            p_profile = Profile(
                userId=p_user.id,
                expertise=p_data["expertise"],
                languages=p_data["languages"],
                bio=p_data["bio"],
                hourlyRate=p_data["rate"],
                appointmentFee=p_data["rate"] / 2,
                isVerified=True,
                experience=15
            )
            db.add(p_profile)
            await db.flush()

            # Create Schedules for each pandit
            for day in range(0, 5): 
                schedule = Schedule(
                    profileId=p_profile.id,
                    dayOfWeek=day,
                    startTime="09:00",
                    endTime="18:00"
                )
                db.add(schedule)

        # Create Reviews
        review1 = Review(
            userId=admin.id,
            templeId=temples[0].id,
            rating=5,
            comment="A very peaceful place."
        )
        review2 = Review(
            userId=admin.id,
            panditId=p_user.id,
            rating=5,
            comment="Very knowledgeable and humble."
        )
        db.add_all([review1, review2])

        # Create Events
        event1 = Event(
            title="Morning Aarti",
            date=datetime.now() + timedelta(hours=2),
            templeId=temples[0].id,
            isLive=True,
            streamUrl="https://example.com/live/somnath"
        )
        db.add(event1)

        await db.commit()
        print("Database seeded successfully with all entities!")

if __name__ == "__main__":
    asyncio.run(seed())
