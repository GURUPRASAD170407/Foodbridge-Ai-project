# ============================================================
# FoodBridge AI - Pydantic Schemas (Request/Response Models)
# ============================================================
from pydantic import BaseModel, EmailStr, field_validator
from typing import Optional, List, Any
from datetime import datetime
from enum import Enum


# ──────────────────────────────────────────
# Auth Schemas
# ──────────────────────────────────────────
class UserRegister(BaseModel):
    full_name: str
    email: EmailStr
    password: str
    role: str = "donor"
    phone: Optional[str] = None
    organization_name: Optional[str] = None
    organization_type: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None

    @field_validator("password")
    @classmethod
    def password_strength(cls, v):
        if len(v) < 6:
            raise ValueError("Password must be at least 6 characters")
        return v

    @field_validator("role")
    @classmethod
    def valid_role(cls, v):
        if v not in ["donor", "ngo", "admin"]:
            raise ValueError("Role must be donor, ngo, or admin")
        return v


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict


class UserResponse(BaseModel):
    id: int
    full_name: str
    email: str
    role: str
    phone: Optional[str]
    organization_name: Optional[str]
    organization_type: Optional[str]
    city: Optional[str]
    latitude: Optional[float]
    longitude: Optional[float]
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


# ──────────────────────────────────────────
# Donation Schemas
# ──────────────────────────────────────────
class DonationCreate(BaseModel):
    food_name: str
    food_type: str
    is_veg: bool = True
    quantity_kg: float
    serves_people: Optional[int] = None
    description: Optional[str] = None
    cooked_at: datetime
    storage_method: str = "room_temp"
    packaging_type: str = "open"
    ambient_temperature: float = 25.0
    humidity_percent: float = 60.0
    pickup_address: str
    pickup_lat: Optional[float] = None
    pickup_lng: Optional[float] = None
    city: Optional[str] = None


class DonationResponse(BaseModel):
    id: int
    donor_id: int
    food_name: str
    food_type: str
    is_veg: bool
    quantity_kg: float
    serves_people: Optional[int]
    description: Optional[str]
    image_url: Optional[str]
    cooked_at: datetime
    storage_method: str
    status: str
    risk_level: Optional[str]
    safe_hours_remaining: Optional[float]
    ai_recommendation: Optional[str]
    carbon_saved_kg: float
    pickup_address: str
    pickup_lat: Optional[float]
    pickup_lng: Optional[float]
    city: Optional[str]
    qr_code_url: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


# ──────────────────────────────────────────
# AI Prediction Schemas
# ──────────────────────────────────────────
class PredictionRequest(BaseModel):
    food_type: str
    is_veg: bool = True
    storage_method: str = "room_temp"
    packaging_type: str = "open"
    ambient_temperature: float = 25.0
    humidity_percent: float = 60.0
    quantity_kg: float = 5.0
    hours_since_cooked: float = 2.0


class PredictionResponse(BaseModel):
    predicted_safe_hours: float
    risk_level: str
    recommendation: str
    confidence_score: float
    carbon_impact_kg: float
    people_that_can_be_fed: int
    urgency_message: str


# ──────────────────────────────────────────
# NGO Schemas
# ──────────────────────────────────────────
class NGOProfileUpdate(BaseModel):
    capacity_per_day: Optional[int] = None
    food_types_accepted: Optional[List[str]] = None
    area_of_operation: Optional[str] = None
    operational_hours: Optional[str] = None
    is_available: Optional[bool] = None


class PickupRequestCreate(BaseModel):
    donation_id: int
    notes: Optional[str] = None


class PickupRequestResponse(BaseModel):
    id: int
    donation_id: int
    ngo_user_id: int
    status: str
    match_score: float
    estimated_distance_km: Optional[float]
    estimated_duration_min: Optional[int]
    pickup_time: Optional[datetime]
    created_at: datetime

    class Config:
        from_attributes = True


# ──────────────────────────────────────────
# Analytics Schemas
# ──────────────────────────────────────────
class AnalyticsResponse(BaseModel):
    total_food_kg: float
    total_people_fed: int
    total_donations: int
    total_carbon_saved: float
    active_donors: int
    active_ngos: int
    recent_donations: List[dict]
    donations_by_category: dict
    weekly_trend: List[dict]
    top_cities: List[dict]


# ──────────────────────────────────────────
# Tracking Schema
# ──────────────────────────────────────────
class TrackingResponse(BaseModel):
    donation_id: int
    current_status: str
    timeline: List[dict]
    donation_details: dict
