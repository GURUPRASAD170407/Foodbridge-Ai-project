# ============================================================
# FoodBridge AI - Analytics & Admin Routers
# ============================================================
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, desc, and_
from datetime import datetime, timedelta
from typing import List
from app.database import get_db
from app.models import User, Donation, DonationStatus, NGOProfile, PickupRequest, AIPrediction, TrackingLog
from app.utils.security import get_current_user, require_role

# ── Analytics Router ───────────────────────────────────────
analytics_router = APIRouter(prefix="/analytics", tags=["Analytics"])


@analytics_router.get("/summary")
def get_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Platform-wide analytics summary."""
    total_donations = db.query(func.count(Donation.id)).scalar() or 0
    total_food_kg = db.query(func.sum(Donation.quantity_kg)).scalar() or 0
    total_people_fed = db.query(func.sum(Donation.serves_people)).scalar() or 0
    total_carbon = db.query(func.sum(Donation.carbon_saved_kg)).scalar() or 0
    active_donors = db.query(func.count(User.id)).filter(User.role == "donor", User.is_active == True).scalar() or 0
    active_ngos = db.query(func.count(User.id)).filter(User.role == "ngo", User.is_active == True).scalar() or 0
    completed = db.query(func.count(Donation.id)).filter(Donation.status == DonationStatus.delivered).scalar() or 0

    return {
        "total_food_kg": round(float(total_food_kg), 2),
        "total_people_fed": int(total_people_fed or 0),
        "total_donations": int(total_donations),
        "completed_donations": int(completed),
        "total_carbon_saved": round(float(total_carbon), 2),
        "active_donors": int(active_donors),
        "active_ngos": int(active_ngos),
        "co2_equivalent_trees": round(float(total_carbon) / 21.7, 1),  # 1 tree absorbs ~21.7 kg CO2/yr
    }


@analytics_router.get("/weekly-trend")
def weekly_trend(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Donations per day for last 7 days."""
    result = []
    for i in range(6, -1, -1):
        day = datetime.utcnow().date() - timedelta(days=i)
        start = datetime.combine(day, datetime.min.time())
        end = datetime.combine(day, datetime.max.time())

        count = db.query(func.count(Donation.id)).filter(
            and_(Donation.created_at >= start, Donation.created_at <= end)
        ).scalar() or 0

        food_kg = db.query(func.sum(Donation.quantity_kg)).filter(
            and_(Donation.created_at >= start, Donation.created_at <= end)
        ).scalar() or 0

        result.append({
            "date": day.strftime("%b %d"),
            "donations": int(count),
            "food_kg": round(float(food_kg), 2),
        })
    return result


@analytics_router.get("/by-category")
def by_category(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Donations grouped by food type."""
    rows = (
        db.query(Donation.food_type, func.count(Donation.id).label("count"))
        .group_by(Donation.food_type)
        .order_by(desc("count"))
        .all()
    )
    return [{"name": r.food_type.capitalize(), "value": r.count} for r in rows]


@analytics_router.get("/by-city")
def by_city(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Donations grouped by city (top 10)."""
    rows = (
        db.query(Donation.city, func.count(Donation.id).label("count"), func.sum(Donation.quantity_kg).label("kg"))
        .filter(Donation.city.isnot(None))
        .group_by(Donation.city)
        .order_by(desc("count"))
        .limit(10)
        .all()
    )
    return [{"city": r.city, "donations": r.count, "food_kg": round(float(r.kg or 0), 2)} for r in rows]


@analytics_router.get("/risk-distribution")
def risk_distribution(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Distribution of AI risk levels across donations."""
    rows = (
        db.query(Donation.risk_level, func.count(Donation.id).label("count"))
        .filter(Donation.risk_level.isnot(None))
        .group_by(Donation.risk_level)
        .all()
    )
    return [{"level": str(r.risk_level.value if hasattr(r.risk_level, 'value') else r.risk_level), "count": r.count} for r in rows]


@analytics_router.get("/map-data")
def map_data(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """All donation locations for the map heatmap."""
    donations = db.query(Donation).filter(
        Donation.pickup_lat.isnot(None),
        Donation.pickup_lng.isnot(None),
        Donation.status.in_([DonationStatus.pending, DonationStatus.matched, DonationStatus.accepted]),
    ).all()

    ngos = db.query(User, NGOProfile).join(NGOProfile).filter(User.role == "ngo", User.is_active == True).all()

    return {
        "donations": [
            {
                "id": d.id,
                "lat": d.pickup_lat,
                "lng": d.pickup_lng,
                "food_name": d.food_name,
                "quantity_kg": d.quantity_kg,
                "status": d.status.value,
                "risk_level": d.risk_level.value if d.risk_level else "unknown",
            }
            for d in donations
        ],
        "ngos": [
            {
                "id": u.id,
                "lat": u.latitude,
                "lng": u.longitude,
                "name": u.organization_name or u.full_name,
                "city": u.city,
            }
            for u, _ in ngos if u.latitude and u.longitude
        ],
    }


# ── NGO Router ─────────────────────────────────────────────
ngo_router = APIRouter(prefix="/ngo", tags=["NGO"])


@ngo_router.get("/dashboard")
def ngo_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("ngo", "admin")),
):
    """NGO-specific dashboard stats."""
    profile = db.query(NGOProfile).filter(NGOProfile.user_id == current_user.id).first()
    total_pickups = profile.total_pickups if profile else 0

    # Nearby available donations
    nearby_donations = db.query(Donation).filter(
        Donation.status == DonationStatus.pending,
        Donation.city == current_user.city
    ).order_by(desc(Donation.created_at)).limit(10).all()

    # My pickup requests
    my_requests = db.query(PickupRequest).filter(
        PickupRequest.ngo_user_id == current_user.id
    ).order_by(desc(PickupRequest.created_at)).limit(10).all()

    return {
        "total_pickups": total_pickups,
        "is_available": profile.is_available if profile else True,
        "capacity_per_day": profile.capacity_per_day if profile else 100,
        "current_workload": profile.current_workload if profile else 0,
        "nearby_donations": [
            {
                "id": d.id,
                "food_name": d.food_name,
                "quantity_kg": d.quantity_kg,
                "city": d.city,
                "risk_level": d.risk_level.value if d.risk_level else "unknown",
                "safe_hours_remaining": d.safe_hours_remaining,
                "pickup_address": d.pickup_address,
                "pickup_lat": d.pickup_lat,
                "pickup_lng": d.pickup_lng,
                "created_at": d.created_at,
            }
            for d in nearby_donations
        ],
        "my_requests": [
            {
                "id": r.id,
                "donation_id": r.donation_id,
                "status": r.status,
                "match_score": r.match_score,
                "distance_km": r.estimated_distance_km,
                "created_at": r.created_at,
            }
            for r in my_requests
        ],
    }


@ngo_router.post("/pickup/{donation_id}")
def request_pickup(
    donation_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("ngo")),
):
    """NGO accepts/requests a pickup for a donation."""
    from app.services.matching_service import haversine_distance, estimate_duration

    donation = db.query(Donation).filter(Donation.id == donation_id).first()
    if not donation:
        raise HTTPException(status_code=404, detail="Donation not found")
    if donation.status.value not in ["pending", "matched"]:
        raise HTTPException(status_code=400, detail="Donation is not available for pickup")

    profile = db.query(NGOProfile).filter(NGOProfile.user_id == current_user.id).first()

    dist = 0.0
    if current_user.latitude and donation.pickup_lat:
        dist = haversine_distance(current_user.latitude, current_user.longitude, donation.pickup_lat, donation.pickup_lng)

    pr = PickupRequest(
        donation_id=donation_id,
        ngo_user_id=current_user.id,
        ngo_profile_id=profile.id if profile else None,
        status="accepted",
        match_score=85.0,
        estimated_distance_km=dist,
        estimated_duration_min=estimate_duration(dist),
        pickup_time=datetime.utcnow(),
    )
    db.add(pr)

    donation.status = DonationStatus.accepted
    if profile:
        profile.current_workload += 1

    db.add(TrackingLog(
        donation_id=donation.id,
        status="accepted",
        message=f"Accepted by NGO: {current_user.organization_name or current_user.full_name}",
        actor_id=current_user.id,
    ))
    db.commit()
    return {"message": "Pickup accepted!", "distance_km": dist, "pickup_request_id": pr.id}


@ngo_router.post("/confirm/{pickup_request_id}")
def confirm_delivery(
    pickup_request_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("ngo")),
):
    """NGO confirms delivery completion."""
    pr = db.query(PickupRequest).filter(PickupRequest.id == pickup_request_id).first()
    if not pr:
        raise HTTPException(status_code=404, detail="Pickup request not found")

    pr.status = "completed"
    pr.delivery_time = datetime.utcnow()
    pr.donation.status = DonationStatus.delivered

    profile = db.query(NGOProfile).filter(NGOProfile.user_id == current_user.id).first()
    if profile:
        profile.total_pickups += 1
        profile.current_workload = max(0, profile.current_workload - 1)

    db.add(TrackingLog(
        donation_id=pr.donation_id,
        status="delivered",
        message="Food delivered and distributed successfully!",
        actor_id=current_user.id,
    ))
    db.commit()
    return {"message": "Delivery confirmed! Impact recorded."}


# ── Admin Router ───────────────────────────────────────────
admin_router = APIRouter(prefix="/admin", tags=["Admin"])


@admin_router.get("/users")
def list_users(
    role: str = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin")),
):
    query = db.query(User)
    if role:
        query = query.filter(User.role == role)
    users = query.order_by(desc(User.created_at)).all()
    return [
        {
            "id": u.id, "full_name": u.full_name, "email": u.email,
            "role": u.role.value, "city": u.city, "is_active": u.is_active,
            "organization_name": u.organization_name, "created_at": u.created_at,
        }
        for u in users
    ]


@admin_router.patch("/users/{user_id}/toggle")
def toggle_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin")),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.is_active = not user.is_active
    db.commit()
    return {"message": f"User {'activated' if user.is_active else 'deactivated'}", "is_active": user.is_active}


@admin_router.get("/donations/all")
def all_donations(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin")),
):
    donations = db.query(Donation).order_by(desc(Donation.created_at)).limit(100).all()
    return [
        {
            "id": d.id, "food_name": d.food_name, "quantity_kg": d.quantity_kg,
            "status": d.status.value, "city": d.city, "risk_level": d.risk_level.value if d.risk_level else None,
            "donor_id": d.donor_id, "created_at": d.created_at,
        }
        for d in donations
    ]
