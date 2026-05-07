# ============================================================
# FoodBridge AI - Auth Router
# ============================================================
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, UserRole, NGOProfile
from app.schemas import UserRegister, UserLogin, TokenResponse
from app.utils.security import hash_password, verify_password, create_access_token, get_current_user
import logging

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=TokenResponse, status_code=201)
def register(payload: UserRegister, db: Session = Depends(get_db)):
    """Register a new user (donor, NGO, or admin)."""
    if db.query(User).filter(User.email == payload.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")

    user = User(
        full_name=payload.full_name,
        email=payload.email,
        hashed_password=hash_password(payload.password),
        role=UserRole(payload.role),
        phone=payload.phone,
        organization_name=payload.organization_name,
        organization_type=payload.organization_type,
        address=payload.address,
        city=payload.city,
        latitude=payload.latitude,
        longitude=payload.longitude,
    )
    db.add(user)
    db.flush()  # get user.id

    # Auto-create NGO profile for NGO users
    if payload.role == "ngo":
        ngo_profile = NGOProfile(
            user_id=user.id,
            capacity_per_day=100,
            food_types_accepted=["veg", "non-veg"],
        )
        db.add(ngo_profile)

    db.commit()
    db.refresh(user)

    token = create_access_token({"sub": str(user.id), "role": user.role.value})
    logger.info(f"New user registered: {user.email} ({user.role.value})")

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "role": user.role.value,
            "organization_name": user.organization_name,
            "city": user.city,
        }
    }


@router.post("/login", response_model=TokenResponse)
def login(payload: UserLogin, db: Session = Depends(get_db)):
    """Authenticate user and return JWT token."""
    user = db.query(User).filter(User.email == payload.email).first()
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    if not user.is_active:
        raise HTTPException(status_code=403, detail="Account is deactivated")

    token = create_access_token({"sub": str(user.id), "role": user.role.value})
    logger.info(f"User logged in: {user.email}")

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "role": user.role.value,
            "organization_name": user.organization_name,
            "city": user.city,
            "latitude": user.latitude,
            "longitude": user.longitude,
        }
    }


@router.get("/me")
def get_me(current_user: User = Depends(get_current_user)):
    """Get current authenticated user profile."""
    return {
        "id": current_user.id,
        "full_name": current_user.full_name,
        "email": current_user.email,
        "role": current_user.role.value,
        "phone": current_user.phone,
        "organization_name": current_user.organization_name,
        "organization_type": current_user.organization_type,
        "city": current_user.city,
        "latitude": current_user.latitude,
        "longitude": current_user.longitude,
        "is_active": current_user.is_active,
        "created_at": current_user.created_at,
    }
