# ============================================================
# FoodBridge AI - NGO Matching & Routing Engine
# ============================================================
import math
from typing import List, Optional
from sqlalchemy.orm import Session
import logging

logger = logging.getLogger(__name__)


def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """
    Calculate the great-circle distance (km) between two points on Earth.
    Uses the Haversine formula.
    """
    R = 6371  # Earth radius in km
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)

    a = math.sin(dphi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2) ** 2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return round(R * c, 2)


def estimate_duration(distance_km: float, speed_kmh: float = 30) -> int:
    """Estimate travel time in minutes at average speed."""
    return max(5, int((distance_km / speed_kmh) * 60))


def score_ngo(
    ngo_profile,
    ngo_user,
    donation,
    distance_km: float,
) -> float:
    """
    Weighted scoring algorithm to rank NGOs for a donation.

    Scoring weights:
      - Distance (40%): closer = higher score
      - Capacity (25%): more capacity left = higher score
      - Food type match (20%): binary match
      - Availability (10%): is_available flag
      - Workload (5%): fewer pending = higher score
    """
    score = 0.0

    # 1. Distance score (40 pts max): decay exponentially
    if distance_km == 0:
        dist_score = 40.0
    else:
        dist_score = max(0, 40 - (distance_km * 2))  # -2 pts per km
    score += dist_score

    # 2. Capacity score (25 pts max)
    capacity_used_pct = ngo_profile.current_workload / max(ngo_profile.capacity_per_day, 1)
    capacity_score = max(0, 25 * (1 - capacity_used_pct))
    score += capacity_score

    # 3. Food type match (20 pts)
    accepted = ngo_profile.food_types_accepted or ["veg", "non-veg"]
    food_pref = "veg" if donation.is_veg else "non-veg"
    if food_pref in accepted or "all" in accepted:
        score += 20.0

    # 4. Availability (10 pts)
    if ngo_profile.is_available:
        score += 10.0

    # 5. Workload (5 pts max)
    workload_score = max(0, 5 - ngo_profile.current_workload)
    score += workload_score

    return round(min(score, 100.0), 2)


def find_matching_ngos(
    db: Session,
    donation,
    max_distance_km: float = 30.0,
    top_n: int = 5,
) -> List[dict]:
    """
    Find and rank the best NGOs for a given donation.

    Returns a list of top_n NGOs with their match scores and distance info.
    """
    from app.models import NGOProfile, User, UserRole

    # Get all active NGOs
    ngo_users = (
        db.query(User, NGOProfile)
        .join(NGOProfile, User.id == NGOProfile.user_id)
        .filter(
            User.role == UserRole.ngo,
            User.is_active == True,
            NGOProfile.is_available == True,
        )
        .all()
    )

    results = []
    donor_lat = donation.pickup_lat or 20.5937  # Default: center of India
    donor_lng = donation.pickup_lng or 78.9629

    for ngo_user, ngo_profile in ngo_users:
        ngo_lat = ngo_user.latitude or 20.5937
        ngo_lng = ngo_user.longitude or 78.9629

        distance = haversine_distance(donor_lat, donor_lng, ngo_lat, ngo_lng)

        if distance > max_distance_km:
            continue

        duration = estimate_duration(distance)
        match_score = score_ngo(ngo_profile, ngo_user, donation, distance)

        results.append({
            "ngo_user_id": ngo_user.id,
            "ngo_profile_id": ngo_profile.id,
            "ngo_name": ngo_user.organization_name or ngo_user.full_name,
            "city": ngo_user.city,
            "phone": ngo_user.phone,
            "latitude": ngo_lat,
            "longitude": ngo_lng,
            "distance_km": distance,
            "estimated_duration_min": duration,
            "match_score": match_score,
            "capacity_per_day": ngo_profile.capacity_per_day,
            "food_types_accepted": ngo_profile.food_types_accepted,
            "operational_hours": ngo_profile.operational_hours,
            "rating": ngo_profile.rating,
            "total_pickups": ngo_profile.total_pickups,
        })

    # Sort by match score descending
    results.sort(key=lambda x: x["match_score"], reverse=True)
    return results[:top_n]
