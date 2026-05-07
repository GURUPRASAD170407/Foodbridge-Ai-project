# ============================================================
# FoodBridge AI - Donations Router
# ============================================================
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc
from datetime import datetime, timedelta
from typing import Optional, List
import os, shutil, qrcode
from io import BytesIO
import base64

from app.database import get_db
from app.models import User, Donation, DonationStatus, StorageMethod, RiskLevel, TrackingLog, AIPrediction
from app.schemas import DonationCreate, DonationResponse
from app.utils.security import get_current_user, require_role
from app.services.ml_service import ml_service
from app.services.matching_service import find_matching_ngos
from app.config import settings

router = APIRouter(prefix="/donations", tags=["Donations"])


def _run_ai_and_save(donation: Donation, db: Session):
    """Run ML prediction for a donation and save results."""
    now = datetime.utcnow()
    cooked_at = donation.cooked_at
    if cooked_at.tzinfo is not None:
        cooked_at = cooked_at.replace(tzinfo=None)
    hours_since = max(0, (now - cooked_at).total_seconds() / 3600)

    result = ml_service.predict(
        food_type=donation.food_type,
        is_veg=donation.is_veg,
        storage_method=donation.storage_method.value if hasattr(donation.storage_method, 'value') else donation.storage_method,
        packaging_type=donation.packaging_type,
        ambient_temperature=donation.ambient_temperature,
        humidity_percent=donation.humidity_percent,
        quantity_kg=donation.quantity_kg,
        hours_since_cooked=hours_since,
    )

    # Update donation fields
    donation.safe_hours_remaining = result["predicted_safe_hours"]
    donation.risk_level = RiskLevel(result["risk_level"])
    donation.ai_recommendation = result["recommendation"]
    donation.carbon_saved_kg = result["carbon_impact_kg"]
    donation.serves_people = result["people_that_can_be_fed"]
    donation.expires_at = now + timedelta(hours=result["predicted_safe_hours"])

    # Save AI prediction log
    pred = AIPrediction(
        donation_id=donation.id,
        user_id=donation.donor_id,
        food_type=donation.food_type,
        is_veg=donation.is_veg,
        storage_method=str(donation.storage_method),
        packaging_type=donation.packaging_type,
        ambient_temperature=donation.ambient_temperature,
        humidity_percent=donation.humidity_percent,
        quantity_kg=donation.quantity_kg,
        hours_since_cooked=hours_since,
        predicted_safe_hours=result["predicted_safe_hours"],
        risk_level=result["risk_level"],
        recommendation=result["recommendation"],
        confidence_score=result["confidence_score"],
    )
    db.add(pred)
    return result


def _generate_qr(donation_id: int) -> str:
    """Generate a QR code for pickup verification. Returns base64 PNG."""
    data = f"FOODBRIDGE:DONATION:{donation_id}:VERIFY"
    qr = qrcode.QRCode(version=1, box_size=10, border=4)
    qr.add_data(data)
    qr.make(fit=True)
    img = qr.make_image(fill_color="#065f46", back_color="white")
    buffer = BytesIO()
    img.save(buffer, format="PNG")
    encoded = base64.b64encode(buffer.getvalue()).decode("utf-8")
    return f"data:image/png;base64,{encoded}"


# ── Endpoints ──────────────────────────────────────────────

@router.post("/", response_model=DonationResponse, status_code=201)
async def create_donation(
    food_name: str = Form(...),
    food_type: str = Form(...),
    is_veg: bool = Form(True),
    quantity_kg: float = Form(...),
    description: Optional[str] = Form(None),
    cooked_at: str = Form(...),
    storage_method: str = Form("room_temp"),
    packaging_type: str = Form("open"),
    ambient_temperature: float = Form(25.0),
    humidity_percent: float = Form(60.0),
    pickup_address: str = Form(...),
    pickup_lat: Optional[float] = Form(None),
    pickup_lng: Optional[float] = Form(None),
    city: Optional[str] = Form(None),
    image: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("donor", "admin")),
):
    """Create a new food donation listing with AI analysis."""
    # Parse datetime
    try:
        cooked_dt = datetime.fromisoformat(cooked_at.replace("Z", "+00:00"))
        cooked_dt = cooked_dt.replace(tzinfo=None)
    except ValueError:
        cooked_dt = datetime.utcnow()

    # Handle image upload
    image_url = None
    if image and image.filename:
        os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
        safe_name = f"{datetime.utcnow().timestamp()}_{image.filename}"
        save_path = os.path.join(settings.UPLOAD_DIR, safe_name)
        with open(save_path, "wb") as f:
            shutil.copyfileobj(image.file, f)
        image_url = f"/uploads/{safe_name}"

    donation = Donation(
        donor_id=current_user.id,
        food_name=food_name,
        food_type=food_type.lower(),
        is_veg=is_veg,
        quantity_kg=quantity_kg,
        description=description,
        image_url=image_url,
        cooked_at=cooked_dt,
        storage_method=StorageMethod(storage_method),
        packaging_type=packaging_type,
        ambient_temperature=ambient_temperature,
        humidity_percent=humidity_percent,
        pickup_address=pickup_address,
        pickup_lat=pickup_lat,
        pickup_lng=pickup_lng,
        city=city or current_user.city,
        status=DonationStatus.pending,
    )
    db.add(donation)
    db.flush()

    # Run AI prediction
    _run_ai_and_save(donation, db)

    # Generate QR code
    donation.qr_code_url = _generate_qr(donation.id)

    # Add tracking log
    db.add(TrackingLog(
        donation_id=donation.id,
        status="created",
        message=f"Donation listed: {food_name} ({quantity_kg}kg)",
        actor_id=current_user.id,
    ))

    db.commit()
    db.refresh(donation)
    return donation


@router.get("/", response_model=List[DonationResponse])
def list_donations(
    status: Optional[str] = Query(None),
    city: Optional[str] = Query(None),
    is_veg: Optional[bool] = Query(None),
    limit: int = Query(50, le=100),
    offset: int = Query(0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List donations with optional filters."""
    query = db.query(Donation)

    # Donors see only their own; NGOs & admin see all
    if current_user.role.value == "donor":
        query = query.filter(Donation.donor_id == current_user.id)

    if status:
        query = query.filter(Donation.status == status)
    if city:
        query = query.filter(Donation.city.ilike(f"%{city}%"))
    if is_veg is not None:
        query = query.filter(Donation.is_veg == is_veg)

    return query.order_by(desc(Donation.created_at)).offset(offset).limit(limit).all()


@router.get("/{donation_id}", response_model=DonationResponse)
def get_donation(
    donation_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get a single donation by ID."""
    donation = db.query(Donation).filter(Donation.id == donation_id).first()
    if not donation:
        raise HTTPException(status_code=404, detail="Donation not found")
    return donation


@router.get("/{donation_id}/match")
def match_ngos(
    donation_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get ranked list of matching NGOs for a donation."""
    donation = db.query(Donation).filter(Donation.id == donation_id).first()
    if not donation:
        raise HTTPException(status_code=404, detail="Donation not found")

    ngos = find_matching_ngos(db, donation)
    return {"donation_id": donation_id, "matches": ngos, "total": len(ngos)}


@router.get("/{donation_id}/tracking")
def get_tracking(
    donation_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get full lifecycle tracking for a donation."""
    donation = db.query(Donation).filter(Donation.id == donation_id).first()
    if not donation:
        raise HTTPException(status_code=404, detail="Donation not found")

    logs = db.query(TrackingLog).filter(
        TrackingLog.donation_id == donation_id
    ).order_by(TrackingLog.created_at).all()

    return {
        "donation_id": donation_id,
        "current_status": donation.status.value,
        "food_name": donation.food_name,
        "quantity_kg": donation.quantity_kg,
        "risk_level": donation.risk_level.value if donation.risk_level else None,
        "safe_hours_remaining": donation.safe_hours_remaining,
        "timeline": [
            {
                "status": log.status,
                "message": log.message,
                "timestamp": log.created_at,
            }
            for log in logs
        ],
    }


@router.patch("/{donation_id}/status")
def update_status(
    donation_id: int,
    new_status: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update donation status (used by NGO on acceptance/pickup)."""
    donation = db.query(Donation).filter(Donation.id == donation_id).first()
    if not donation:
        raise HTTPException(status_code=404, detail="Donation not found")

    valid_statuses = [s.value for s in DonationStatus]
    if new_status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Choose: {valid_statuses}")

    old_status = donation.status.value
    donation.status = DonationStatus(new_status)

    db.add(TrackingLog(
        donation_id=donation.id,
        status=new_status,
        message=f"Status updated: {old_status} → {new_status}",
        actor_id=current_user.id,
    ))
    db.commit()
    return {"message": f"Status updated to {new_status}", "donation_id": donation_id}
