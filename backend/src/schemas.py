from pydantic import BaseModel, field_validator
from typing import List, Optional, Union
from datetime import datetime

class ScheduleBase(BaseModel):
    dayOfWeek: int
    startTime: str
    endTime: str

class Schedule(ScheduleBase):
    id: str
    profileId: str
    class Config:
        from_attributes = True

class ProfileBase(BaseModel):
    expertise: Union[str, List[str]]
    languages: Union[str, List[str]]
    bio: str
    hourlyRate: float
    appointmentFee: float = 0
    experience: int = 0
    qualification: Optional[str] = None
    achievements: Optional[str] = None
    lineage: Optional[str] = None
    phoneNumber: Optional[str] = None
    avatarUrl: Optional[str] = None

    @field_validator('expertise', 'languages', mode='before')
    @classmethod
    def split_str(cls, v):
        if isinstance(v, str):
            return [s.strip() for s in v.split(',')] if v else []
        return v

class ProfileCreate(ProfileBase):
    pass

class Profile(ProfileBase):
    id: str
    userId: str
    expertise: List[str]
    languages: List[str]
    templeId: Optional[str] = None
    isVerified: bool
    availability: List[Schedule] = []

    class Config:
        from_attributes = True

class UserBase(BaseModel):
    email: str
    name: str
    role: str = "USER"
    phone: Optional[str] = None
    address: Optional[str] = None

class UserCreate(UserBase):
    password: str

class LoginRequest(BaseModel):
    email: str
    password: str

class User(UserBase):
    id: str
    createdAt: datetime
    profile: Optional[Profile] = None

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str
    user: User

class PujaBase(BaseModel):
    title: str
    description: str
    duration: int
    basePrice: float
    templeId: Optional[str] = None

class Puja(PujaBase):
    id: str
    class Config:
        from_attributes = True

class TempleBase(BaseModel):
    name: str
    category: str
    description: str
    location: str
    images: Union[str, List[str]]
    history: Optional[str] = None
    timings: Optional[str] = None

    @field_validator('images', mode='before')
    @classmethod
    def split_images(cls, v):
        if isinstance(v, str):
            return [s.strip() for s in v.split(',')] if v else []
        return v

class Temple(TempleBase):
    id: str
    images: List[str]
    pujas: List[Puja] = []
    class Config:
        from_attributes = True

class BookingCreate(BaseModel):
    userId: str
    panditId: Optional[str] = None
    pujaId: Optional[str] = None
    templeId: Optional[str] = None
    date: datetime

class Booking(BaseModel):
    id: str
    userId: str
    panditId: Optional[str] = None
    pujaId: Optional[str] = None
    templeId: Optional[str] = None
    date: datetime
    status: str
    paymentId: Optional[str] = None
    user: Optional[User] = None
    pandit: Optional[User] = None
    puja: Optional[Puja] = None
    temple: Optional[Temple] = None

    class Config:
        from_attributes = True

class AdminStats(BaseModel):
    users: int
    bookings: int
    temples: int
    pandits: int
    recentBookings: List[Booking]

class PaymentInitiate(BaseModel):
    bookingId: str
    amount: float
    userId: str
    method: str

class ReviewBase(BaseModel):
    rating: int
    comment: Optional[str] = None
    templeId: Optional[str] = None
    panditId: Optional[str] = None

class ReviewCreate(ReviewBase):
    userId: str

class Review(ReviewBase):
    id: str
    userId: str
    createdAt: datetime
    user: Optional[User] = None

    class Config:
        from_attributes = True
