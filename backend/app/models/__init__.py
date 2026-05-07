# ============================================================
# FoodBridge AI - SQLAlchemy Models
# ============================================================
from sqlalchemy import (
    Column, Integer, String, Float, Boolean, DateTime,
    ForeignKey, Enum, Text, JSON
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from app.database import Base


# ──────────────────────────────────────────
# Enums
# ──────────────────────────────────────────
class UserRole(str, enum.Enum):
    donor = "donor"
    ngo = "ngo"
    admin = "admin"


class DonationStatus(str, enum.Enum):
    pending = "pending"
    matched = "matched"
    accepted = "accepted"
    picked_up = "picked_up"
    delivered = "delivered"
    expired = "expired"
    cancelled = "cancelled"


class RiskLevel(str, enum.Enum):
    low = "low"
    medium = "medium"
    high = "high"


class StorageMethod(str, enum.Enum):
    room_temp = "room_temp"
    refrigerated = "refrigerated"
    frozen = "frozen"
    hot_kept = "hot_kept"


# ──────────────────────────────────────────
# User Model
# ──────────────────────────────────────────
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(150), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    role = Column(Enum(UserRole), default=UserRole.donor, nullable=False)
    phone = Column(String(20), nullable=True)
    organization_name = Column(String(200), nullable=True)
    organization_type = Column(String(100), nullable=True)  # e.g. Restaurant, Bakery, NGO
    address = Column(Text, nullable=True)
    city = Column(String(100), nullable=True)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    profile_image = Column(String(500), nullable=True)
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    donations = relationship("Donation", back_populates="donor", foreign_keys="Donation.donor_id")
    ngo_profile = relationship("NGOProfile", back_populates="user", uselist=False)
    pickup_requests = relationship("PickupRequest", back_populates="ngo_user")
    ai_predictions = relationship("AIPrediction", back_populates="user")


# ──────────────────────────────────────────
# NGO Profile Model
# ──────────────────────────────────────────
class NGOProfile(Base):
    __tablename__ = "ngo_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True)
    registration_number = Column(String(100), nullable=True)
    capacity_per_day = Column(Integer, default=100)   # meals/kg capacity
    food_types_accepted = Column(JSON, default=["veg", "non-veg"])
    area_of_operation = Column(String(200), nullable=True)
    operational_hours = Column(String(100), default="9AM-6PM")
    current_workload = Column(Integer, default=0)    # current pending pickups
    total_pickups = Column(Integer, default=0)
    rating = Column(Float, default=5.0)
    is_available = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    user = relationship("User", back_populates="ngo_profile")
    pickup_requests = relationship("PickupRequest", back_populates="ngo")


# ──────────────────────────────────────────
# Donation / Food Listing Model
# ──────────────────────────────────────────
class Donation(Base):
    __tablename__ = "donations"

    id = Column(Integer, primary_key=True, index=True)
    donor_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)

    # Food details
    food_name = Column(String(200), nullable=False)
    food_type = Column(String(50), nullable=False)   # e.g. rice, curry, bread
    is_veg = Column(Boolean, default=True)
    quantity_kg = Column(Float, nullable=False)
    serves_people = Column(Integer, nullable=True)   # estimated people served
    description = Column(Text, nullable=True)
    image_url = Column(String(500), nullable=True)

    # Freshness details
    cooked_at = Column(DateTime(timezone=True), nullable=False)
    storage_method = Column(Enum(StorageMethod), default=StorageMethod.room_temp)
    packaging_type = Column(String(100), default="open")
    ambient_temperature = Column(Float, default=25.0)  # Celsius
    humidity_percent = Column(Float, default=60.0)

    # Location
    pickup_address = Column(Text, nullable=False)
    pickup_lat = Column(Float, nullable=True)
    pickup_lng = Column(Float, nullable=True)
    city = Column(String(100), nullable=True)

    # Status & AI
    status = Column(Enum(DonationStatus), default=DonationStatus.pending)
    risk_level = Column(Enum(RiskLevel), nullable=True)
    safe_hours_remaining = Column(Float, nullable=True)
    ai_recommendation = Column(String(200), nullable=True)
    carbon_saved_kg = Column(Float, default=0.0)

    # QR code for pickup verification
    qr_code_url = Column(String(500), nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    expires_at = Column(DateTime(timezone=True), nullable=True)

    # Relationships
    donor = relationship("User", back_populates="donations", foreign_keys=[donor_id])
    pickup_requests = relationship("PickupRequest", back_populates="donation")
    ai_prediction = relationship("AIPrediction", back_populates="donation", uselist=False)
    tracking_logs = relationship("TrackingLog", back_populates="donation")


# ──────────────────────────────────────────
# Pickup Request Model
# ──────────────────────────────────────────
class PickupRequest(Base):
    __tablename__ = "pickup_requests"

    id = Column(Integer, primary_key=True, index=True)
    donation_id = Column(Integer, ForeignKey("donations.id", ondelete="CASCADE"))
    ngo_user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"))
    ngo_profile_id = Column(Integer, ForeignKey("ngo_profiles.id", ondelete="CASCADE"))

    status = Column(String(50), default="pending")   # pending, accepted, rejected, completed
    match_score = Column(Float, default=0.0)         # AI matching score
    estimated_distance_km = Column(Float, nullable=True)
    estimated_duration_min = Column(Integer, nullable=True)
    pickup_time = Column(DateTime(timezone=True), nullable=True)
    delivery_time = Column(DateTime(timezone=True), nullable=True)
    notes = Column(Text, nullable=True)
    qr_verified = Column(Boolean, default=False)
    certificate_url = Column(String(500), nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    donation = relationship("Donation", back_populates="pickup_requests")
    ngo_user = relationship("User", back_populates="pickup_requests")
    ngo = relationship("NGOProfile", back_populates="pickup_requests")


# ──────────────────────────────────────────
# AI Prediction Log
# ──────────────────────────────────────────
class AIPrediction(Base):
    __tablename__ = "ai_predictions"

    id = Column(Integer, primary_key=True, index=True)
    donation_id = Column(Integer, ForeignKey("donations.id", ondelete="CASCADE"), nullable=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=True)

    # Input features
    food_type = Column(String(50))
    is_veg = Column(Boolean)
    storage_method = Column(String(50))
    packaging_type = Column(String(50))
    ambient_temperature = Column(Float)
    humidity_percent = Column(Float)
    quantity_kg = Column(Float)
    hours_since_cooked = Column(Float)

    # Predictions
    predicted_safe_hours = Column(Float)
    risk_level = Column(String(20))
    recommendation = Column(String(200))
    confidence_score = Column(Float)

    model_version = Column(String(50), default="v1.0")
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    donation = relationship("Donation", back_populates="ai_prediction")
    user = relationship("User", back_populates="ai_predictions")


# ──────────────────────────────────────────
# Tracking / Audit Log
# ──────────────────────────────────────────
class TrackingLog(Base):
    __tablename__ = "tracking_logs"

    id = Column(Integer, primary_key=True, index=True)
    donation_id = Column(Integer, ForeignKey("donations.id", ondelete="CASCADE"))
    status = Column(String(50))
    message = Column(Text)
    actor_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    extra_data = Column(JSON, default={})
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    donation = relationship("Donation", back_populates="tracking_logs")


# ──────────────────────────────────────────
# Analytics Snapshot
# ──────────────────────────────────────────
class AnalyticsSnapshot(Base):
    __tablename__ = "analytics_snapshots"

    id = Column(Integer, primary_key=True, index=True)
    date = Column(String(20), unique=True)         # YYYY-MM-DD
    total_donations = Column(Integer, default=0)
    total_food_kg = Column(Float, default=0.0)
    total_people_fed = Column(Integer, default=0)
    total_carbon_saved = Column(Float, default=0.0)
    active_donors = Column(Integer, default=0)
    active_ngos = Column(Integer, default=0)
    donations_by_city = Column(JSON, default={})
    donations_by_category = Column(JSON, default={})
    created_at = Column(DateTime(timezone=True), server_default=func.now())
