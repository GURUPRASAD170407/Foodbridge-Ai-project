# ============================================================
# FoodBridge AI - Prediction Router
# ============================================================
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas import PredictionRequest, PredictionResponse
from app.services.ml_service import ml_service
from app.utils.security import get_current_user
from app.models import User

router = APIRouter(prefix="/predict", tags=["AI Prediction"])


@router.post("/", response_model=PredictionResponse)
def predict_food_safety(
    payload: PredictionRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Run AI prediction on food safety.
    Returns: safe hours, risk level, recommendation, carbon impact.
    """
    result = ml_service.predict(
        food_type=payload.food_type,
        is_veg=payload.is_veg,
        storage_method=payload.storage_method,
        packaging_type=payload.packaging_type,
        ambient_temperature=payload.ambient_temperature,
        humidity_percent=payload.humidity_percent,
        quantity_kg=payload.quantity_kg,
        hours_since_cooked=payload.hours_since_cooked,
    )
    return result
