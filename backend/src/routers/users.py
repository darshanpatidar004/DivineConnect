from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from ..database import get_db
from ..models import User, Profile
from ..schemas import User as UserSchema
from ..dependencies import get_current_user
import os
import shutil
import json

router = APIRouter(prefix="/api/v1/users", tags=["users"])

@router.get("/profile", response_model=UserSchema)
async def get_profile(current_user: User = Depends(get_current_user)):
    return current_user

@router.put("/profile")
async def update_profile(
    name: str = Form(None),
    phone: str = Form(None),
    address: str = Form(None),
    avatarUrl: str = Form(None),
    profileData: str = Form(None),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    if name: current_user.name = name
    if phone: current_user.phone = phone
    if address: current_user.address = address
    
    if profileData or avatarUrl:
        parsed_profile = json.loads(profileData) if profileData else {}
        if avatarUrl: parsed_profile['avatarUrl'] = avatarUrl
        
        # Ensure lists are strings for comma-separated storage if needed
        if isinstance(parsed_profile.get('expertise'), list):
            parsed_profile['expertise'] = ",".join(parsed_profile['expertise'])
        if isinstance(parsed_profile.get('languages'), list):
            parsed_profile['languages'] = ",".join(parsed_profile['languages'])

        result = await db.execute(select(Profile).where(Profile.userId == current_user.id))
        profile = result.scalars().first()
        
        if profile:
            for key, value in parsed_profile.items():
                if hasattr(profile, key):
                    setattr(profile, key, value)
        else:
            new_profile = Profile(
                userId=current_user.id,
                expertise=parsed_profile.get('expertise', ''),
                languages=parsed_profile.get('languages', ''),
                bio=parsed_profile.get('bio', ''),
                hourlyRate=parsed_profile.get('hourlyRate', 0),
                **{k: v for k, v in parsed_profile.items() if k not in ['userId', 'expertise', 'languages', 'bio', 'hourlyRate']}
            )
            db.add(new_profile)
    
    await db.commit()
    return {"message": "Profile updated successfully"}

@router.post("/upload") # Replaced with a root-level upload in main usually, but I'll keep it here for now
async def upload_photo(
    photo: UploadFile = File(...),
    current_user: User = Depends(get_current_user)
):
    upload_dir = "public/uploads"
    if not os.path.exists(upload_dir):
        os.makedirs(upload_dir)
    
    file_extension = os.path.splitext(photo.filename)[1]
    file_name = f"photo-{current_user.id}-{int(os.path.getmtime('.'))}{file_extension}"
    file_path = os.path.join(upload_dir, file_name)
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(photo.file, buffer)
    
    url = f"http://localhost:8000/uploads/{file_name}"
    return {"url": url}
