from fastapi import FastAPI, UploadFile, File, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from .database import engine, Base
from .models import User
from .dependencies import get_current_user
from .routers import auth, users, temples, bookings, admin, payments, ai, events, reviews, websockets
import os

app = FastAPI(title="DivineConnect API")

# CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create tables on startup
@app.on_event("startup")
async def startup():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    
    # Ensure upload directory exists
    os.makedirs("public/uploads", exist_ok=True)

# Static files
app.mount("/uploads", StaticFiles(directory="public/uploads"), name="uploads")

# Health check
@app.get("/api/v1/health")
async def health():
    return {"status": "ok", "message": "DivineConnect Backend is running with Python/FastAPI"}

@app.post("/api/v1/upload")
async def root_upload(
    photo: UploadFile = File(...),
    current_user: User = Depends(get_current_user)
):
    from .routers.users import upload_photo
    return await upload_photo(photo, current_user)

# Include routers
app.include_router(auth.router)
app.include_router(users.router)
app.include_router(temples.router)
app.include_router(bookings.router)
app.include_router(admin.router)
app.include_router(payments.router)
app.include_router(ai.router)
app.include_router(events.router)
app.include_router(reviews.router)
app.include_router(websockets.router)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("src.main:app", host="0.0.0.0", port=8000, reload=True)
