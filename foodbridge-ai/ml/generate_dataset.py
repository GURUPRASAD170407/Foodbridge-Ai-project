# ============================================================
# FoodBridge AI - Synthetic Dataset Generator
# ============================================================
# Generates realistic food safety training data for the ML model.
# Run: python generate_dataset.py
# ============================================================
import pandas as pd
import numpy as np
import os

np.random.seed(42)
N = 5000  # samples

# ── Feature Definitions ────────────────────────────────────
FOOD_TYPES = {
    "rice": {"base_hours": 6, "is_veg": 1},
    "curry": {"base_hours": 5, "is_veg": 1},
    "bread": {"base_hours": 24, "is_veg": 1},
    "dal": {"base_hours": 6, "is_veg": 1},
    "vegetables": {"base_hours": 8, "is_veg": 1},
    "salad": {"base_hours": 4, "is_veg": 1},
    "meat": {"base_hours": 4, "is_veg": 0},
    "fish": {"base_hours": 3, "is_veg": 0},
    "soup": {"base_hours": 5, "is_veg": 1},
    "snacks": {"base_hours": 24, "is_veg": 1},
    "dessert": {"base_hours": 12, "is_veg": 1},
    "fruits": {"base_hours": 18, "is_veg": 1},
    "dairy": {"base_hours": 6, "is_veg": 1},
    "other": {"base_hours": 6, "is_veg": 1},
}

STORAGE_MULTIPLIERS = {
    "room_temp": 1.0,
    "refrigerated": 3.0,
    "frozen": 10.0,
    "hot_kept": 1.5,
}

PACKAGING_MULTIPLIERS = {
    "open": 1.0,
    "covered": 1.1,
    "sealed": 1.3,
    "vacuum": 1.5,
}

# ── Generate Dataset ────────────────────────────────────────
food_types = list(FOOD_TYPES.keys())
storage_methods = list(STORAGE_MULTIPLIERS.keys())
packaging_types = list(PACKAGING_MULTIPLIERS.keys())

records = []
for _ in range(N):
    food = np.random.choice(food_types)
    storage = np.random.choice(storage_methods, p=[0.50, 0.30, 0.10, 0.10])
    packaging = np.random.choice(packaging_types, p=[0.40, 0.30, 0.20, 0.10])
    temp = np.random.uniform(15, 45)   # ambient temperature °C
    humidity = np.random.uniform(30, 95)  # relative humidity %
    qty_kg = np.random.uniform(0.5, 50)
    hours_since = np.random.uniform(0, 12)

    base = FOOD_TYPES[food]["base_hours"]
    is_veg = FOOD_TYPES[food]["is_veg"]

    # ── Physics-based safe hours calculation ──
    safe_hours = base * STORAGE_MULTIPLIERS[storage] * PACKAGING_MULTIPLIERS[packaging]

    # Temperature effect (Arrhenius-like)
    if temp > 35:
        safe_hours *= 0.55
    elif temp > 30:
        safe_hours *= 0.75
    elif temp < 10:
        safe_hours *= 1.5

    # Humidity effect
    if humidity > 80:
        safe_hours *= 0.82
    elif humidity > 70:
        safe_hours *= 0.93

    # Non-veg decays faster
    if not is_veg:
        safe_hours *= 0.8

    # Subtract time already elapsed
    remaining = max(0, safe_hours - hours_since)

    # Add realistic noise
    remaining += np.random.normal(0, 0.5)
    remaining = max(0, round(remaining, 2))

    # Risk label
    if remaining >= 6:
        risk = "low"
    elif remaining >= 2:
        risk = "medium"
    else:
        risk = "high"

    records.append({
        "food_type": food,
        "is_veg": is_veg,
        "storage_method": storage,
        "packaging_type": packaging,
        "ambient_temperature": round(temp, 1),
        "humidity_percent": round(humidity, 1),
        "quantity_kg": round(qty_kg, 2),
        "hours_since_cooked": round(hours_since, 2),
        "safe_hours_remaining": remaining,
        "risk_level": risk,
    })

df = pd.DataFrame(records)
os.makedirs("dataset", exist_ok=True)
df.to_csv("dataset/food_safety_dataset.csv", index=False)

print(f"[OK] Dataset generated: {len(df)} records")
print(f"Risk distribution:\n{df['risk_level'].value_counts()}")
print(f"\nSample:\n{df.head(3)}")
