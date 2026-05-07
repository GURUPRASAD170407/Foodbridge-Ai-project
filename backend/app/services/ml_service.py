# ============================================================
# FoodBridge AI - ML Prediction Service
# ============================================================
import os
import joblib
import numpy as np
from typing import Optional
import logging

logger = logging.getLogger(__name__)

# ── Encoding maps (must match training) ──
FOOD_TYPE_MAP = {
    "rice": 0, "curry": 1, "bread": 2, "dal": 3, "vegetables": 4,
    "salad": 5, "meat": 6, "fish": 7, "soup": 8, "snacks": 9,
    "dessert": 10, "fruits": 11, "dairy": 12, "other": 13
}

STORAGE_MAP = {
    "room_temp": 0, "refrigerated": 1, "frozen": 2, "hot_kept": 3
}

PACKAGING_MAP = {
    "open": 0, "covered": 1, "sealed": 2, "vacuum": 3
}

RISK_THRESHOLDS = {
    "low": lambda h: h >= 6,
    "medium": lambda h: 2 <= h < 6,
    "high": lambda h: h < 2,
}

RECOMMENDATIONS = {
    "low": "Safe for donation. Standard pickup within 6 hours recommended.",
    "medium": "Moderate risk. Refrigerate immediately & arrange pickup within 2 hours.",
    "high": "High risk. Immediate pickup required or food is unsafe.",
}


class MLService:
    """Loads trained ML model and provides prediction API."""

    def __init__(self):
        self.model = None
        self.scaler = None
        self._load_model()

    def _load_model(self):
        """Try to load the trained model from disk."""
        base = os.path.dirname(os.path.abspath(__file__))
        model_path = os.path.join(base, "..", "..", "..", "ml", "models", "food_safety_model.joblib")
        scaler_path = os.path.join(base, "..", "..", "..", "ml", "models", "scaler.joblib")

        try:
            self.model = joblib.load(os.path.normpath(model_path))
            self.scaler = joblib.load(os.path.normpath(scaler_path))
            logger.info("✅ ML model loaded successfully.")
        except FileNotFoundError:
            logger.warning("⚠️  ML model not found. Using rule-based fallback.")
            self.model = None
            self.scaler = None

    def _rule_based_predict(self, data: dict) -> float:
        """Fallback rule-based prediction when model not available."""
        base_hours = {
            "rice": 6, "curry": 5, "bread": 12, "dal": 6, "vegetables": 8,
            "salad": 4, "meat": 4, "fish": 3, "soup": 5, "snacks": 24,
            "dessert": 10, "fruits": 18, "dairy": 6, "other": 6
        }.get(data["food_type"], 6)

        # Adjustments
        if data["storage_method"] == "refrigerated":
            base_hours *= 3
        elif data["storage_method"] == "frozen":
            base_hours *= 10
        elif data["storage_method"] == "hot_kept":
            base_hours *= 1.5

        if data["ambient_temperature"] > 35:
            base_hours *= 0.6
        elif data["ambient_temperature"] > 30:
            base_hours *= 0.8

        if data["humidity_percent"] > 80:
            base_hours *= 0.85

        if data["packaging_type"] == "sealed":
            base_hours *= 1.3
        elif data["packaging_type"] == "vacuum":
            base_hours *= 1.5

        # Subtract time already elapsed
        remaining = base_hours - data["hours_since_cooked"]
        return max(0, round(remaining, 2))

    def predict(self, food_type: str, is_veg: bool, storage_method: str,
                packaging_type: str, ambient_temperature: float,
                humidity_percent: float, quantity_kg: float,
                hours_since_cooked: float) -> dict:
        """Run prediction and return full result dict."""

        data = {
            "food_type": food_type.lower(),
            "is_veg": int(is_veg),
            "storage_method": storage_method,
            "packaging_type": packaging_type,
            "ambient_temperature": ambient_temperature,
            "humidity_percent": humidity_percent,
            "quantity_kg": quantity_kg,
            "hours_since_cooked": hours_since_cooked,
        }

        if self.model and self.scaler:
            try:
                features = np.array([[
                    FOOD_TYPE_MAP.get(data["food_type"], 13),
                    data["is_veg"],
                    STORAGE_MAP.get(data["storage_method"], 0),
                    PACKAGING_MAP.get(data["packaging_type"], 0),
                    data["ambient_temperature"],
                    data["humidity_percent"],
                    data["quantity_kg"],
                    data["hours_since_cooked"],
                ]])
                features_scaled = self.scaler.transform(features)
                safe_hours = float(self.model.predict(features_scaled)[0])
                safe_hours = max(0, round(safe_hours, 2))
                confidence = 0.87
            except Exception as e:
                logger.error(f"Model prediction failed: {e}. Using fallback.")
                safe_hours = self._rule_based_predict(data)
                confidence = 0.72
        else:
            safe_hours = self._rule_based_predict(data)
            confidence = 0.72

        # Risk classification
        if safe_hours >= 6:
            risk_level = "low"
        elif safe_hours >= 2:
            risk_level = "medium"
        else:
            risk_level = "high"

        recommendation = RECOMMENDATIONS[risk_level]

        # Carbon impact (avg 2.5 kg CO2 per kg food waste avoided)
        carbon_impact = round(quantity_kg * 2.5, 2)

        # People fed estimate (avg 0.4 kg per meal)
        people_fed = max(1, int(quantity_kg / 0.4))

        # Urgency message
        if safe_hours < 1:
            urgency_message = "🚨 CRITICAL: Food expires in under 1 hour!"
        elif safe_hours < 3:
            urgency_message = f"⚠️ URGENT: Only {safe_hours:.1f} hours remaining for safe consumption."
        elif safe_hours < 6:
            urgency_message = f"📦 Pickup recommended within {safe_hours:.1f} hours."
        else:
            urgency_message = f"✅ Food is safe for approximately {safe_hours:.1f} more hours."

        return {
            "predicted_safe_hours": safe_hours,
            "risk_level": risk_level,
            "recommendation": recommendation,
            "confidence_score": confidence,
            "carbon_impact_kg": carbon_impact,
            "people_that_can_be_fed": people_fed,
            "urgency_message": urgency_message,
        }


# Singleton instance
ml_service = MLService()
