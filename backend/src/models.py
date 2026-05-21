from sqlalchemy import Column, String, Integer, Float, Boolean, ForeignKey, DateTime, Table
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from .database import Base
import uuid

def generate_uuid():
    return str(uuid.uuid4())

class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=generate_uuid)
    email = Column(String, unique=True, index=True, nullable=False)
    password = Column(String, nullable=False)
    name = Column(String, nullable=False)
    role = Column(String, default="USER") # USER, PANDIT, TEMPLE_ADMIN, SUPER_ADMIN
    phone = Column(String, nullable=True)
    address = Column(String, nullable=True)
    createdAt = Column(DateTime, default=func.now())

    profile = relationship("Profile", back_populates="user", uselist=False)
    bookings = relationship("Booking", back_populates="user", foreign_keys="Booking.userId")
    panditBookings = relationship("Booking", back_populates="pandit", foreign_keys="Booking.panditId")

class Profile(Base):
    __tablename__ = "profiles"

    id = Column(String, primary_key=True, default=generate_uuid)
    userId = Column(String, ForeignKey("users.id"), unique=True)
    expertise = Column(String, nullable=False)
    languages = Column(String, nullable=False)
    bio = Column(String, nullable=False)
    hourlyRate = Column(Float, nullable=False)
    appointmentFee = Column(Float, default=0)
    templeId = Column(String, ForeignKey("temples.id"), nullable=True)
    isVerified = Column(Boolean, default=False)
    experience = Column(Integer, default=0)
    qualification = Column(String, nullable=True)
    achievements = Column(String, nullable=True)
    lineage = Column(String, nullable=True)
    phoneNumber = Column(String, nullable=True)
    avatarUrl = Column(String, nullable=True)

    user = relationship("User", back_populates="profile")
    temple = relationship("Temple", back_populates="pandits")
    availability = relationship("Schedule", back_populates="profile")

class Schedule(Base):
    __tablename__ = "schedules"

    id = Column(String, primary_key=True, default=generate_uuid)
    profileId = Column(String, ForeignKey("profiles.id"))
    dayOfWeek = Column(Integer) # 0-6
    startTime = Column(String) # "HH:MM"
    endTime = Column(String) # "HH:MM"

    profile = relationship("Profile", back_populates="availability")

class Temple(Base):
    __tablename__ = "temples"

    id = Column(String, primary_key=True, default=generate_uuid)
    name = Column(String, nullable=False)
    category = Column(String, nullable=False)
    description = Column(String, nullable=False)
    location = Column(String, nullable=False)
    images = Column(String, nullable=False) # Comma separated
    history = Column(String, nullable=True)
    timings = Column(String, nullable=True)
    adminId = Column(String, nullable=False)

    pujas = relationship("Puja", back_populates="temple")
    pandits = relationship("Profile", back_populates="temple")
    bookings = relationship("Booking", back_populates="temple")

class Puja(Base):
    __tablename__ = "pujas"

    id = Column(String, primary_key=True, default=generate_uuid)
    title = Column(String, nullable=False)
    description = Column(String, nullable=False)
    duration = Column(Integer, nullable=False)
    basePrice = Column(Float, nullable=False)
    templeId = Column(String, ForeignKey("temples.id"), nullable=True)

    temple = relationship("Temple", back_populates="pujas")
    bookings = relationship("Booking", back_populates="puja")

class Booking(Base):
    __tablename__ = "bookings"

    id = Column(String, primary_key=True, default=generate_uuid)
    userId = Column(String, ForeignKey("users.id"), nullable=False)
    panditId = Column(String, ForeignKey("users.id"), nullable=True)
    pujaId = Column(String, ForeignKey("pujas.id"), nullable=True)
    templeId = Column(String, ForeignKey("temples.id"), nullable=True)
    date = Column(DateTime, nullable=False)
    status = Column(String, default="PENDING") # PENDING, CONFIRMED, COMPLETED, CANCELLED
    paymentId = Column(String, nullable=True)

    user = relationship("User", back_populates="bookings", foreign_keys=[userId])
    pandit = relationship("User", back_populates="panditBookings", foreign_keys=[panditId])
    puja = relationship("Puja", back_populates="bookings")
    temple = relationship("Temple", back_populates="bookings")

class Review(Base):
    __tablename__ = "reviews"

    id = Column(String, primary_key=True, default=generate_uuid)
    userId = Column(String, ForeignKey("users.id"), nullable=False)
    templeId = Column(String, ForeignKey("temples.id"), nullable=True)
    panditId = Column(String, ForeignKey("users.id"), nullable=True)
    rating = Column(Integer, nullable=False)
    comment = Column(String, nullable=True)
    createdAt = Column(DateTime, default=func.now())

class Event(Base):
    __tablename__ = "events"

    id = Column(String, primary_key=True, default=generate_uuid)
    title = Column(String, nullable=False)
    date = Column(DateTime, nullable=False)
    templeId = Column(String, ForeignKey("temples.id"), nullable=False)
    isLive = Column(Boolean, default=False)
    streamUrl = Column(String, nullable=True)
