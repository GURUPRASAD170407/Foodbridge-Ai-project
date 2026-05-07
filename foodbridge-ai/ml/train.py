# ============================================================
# FoodBridge AI - ML Model Training Script
# ============================================================
# Trains Random Forest + XGBoost models to predict food safety.
# Run: python train.py
# Outputs: models/food_safety_model.joblib, models/scaler.joblib
# ============================================================
import sys
import io
# Force UTF-8 output on Windows
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

import pandas as pd
import numpy as np
import joblib
import os
from sklearn.ensemble import RandomForestRegressor, RandomForestClassifier
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.metrics import (
    mean_absolute_error, r2_score,
    classification_report, confusion_matrix, accuracy_score,
)

# Try importing XGBoost
try:
    import xgboost as xgb
    USE_XGB = True
    print("[OK] XGBoost available")
except ImportError:
    USE_XGB = False
    print("[WARN] XGBoost not found. Using Random Forest only.")

# -- Load Dataset -----------------------------------------------------------
print("\n[1/5] Loading dataset...")
if not os.path.exists("dataset/food_safety_dataset.csv"):
    print("Dataset not found. Generating it now...")
    import subprocess
    PYTHON = sys.executable
    subprocess.run([PYTHON, "generate_dataset.py"], check=True)

df = pd.read_csv("dataset/food_safety_dataset.csv")
print(f"   Loaded {len(df)} records | Columns: {list(df.columns)}")

# -- Feature Engineering ----------------------------------------------------
print("\n[2/5] Feature engineering...")

FOOD_TYPE_MAP = {
    "rice": 0, "curry": 1, "bread": 2, "dal": 3, "vegetables": 4,
    "salad": 5, "meat": 6, "fish": 7, "soup": 8, "snacks": 9,
    "dessert": 10, "fruits": 11, "dairy": 12, "other": 13
}
STORAGE_MAP = {"room_temp": 0, "refrigerated": 1, "frozen": 2, "hot_kept": 3}
PACKAGING_MAP = {"open": 0, "covered": 1, "sealed": 2, "vacuum": 3}
RISK_MAP = {"low": 0, "medium": 1, "high": 2}

df["food_type_enc"] = df["food_type"].map(FOOD_TYPE_MAP).fillna(13)
df["storage_enc"] = df["storage_method"].map(STORAGE_MAP).fillna(0)
df["packaging_enc"] = df["packaging_type"].map(PACKAGING_MAP).fillna(0)
df["risk_enc"] = df["risk_level"].map(RISK_MAP)

FEATURES = [
    "food_type_enc", "is_veg", "storage_enc", "packaging_enc",
    "ambient_temperature", "humidity_percent", "quantity_kg", "hours_since_cooked"
]
TARGET_REG = "safe_hours_remaining"
TARGET_CLF = "risk_enc"

X = df[FEATURES].values
y_reg = df[TARGET_REG].values
y_clf = df[TARGET_CLF].values

# -- Train/Test Split -------------------------------------------------------
X_train, X_test, y_reg_train, y_reg_test, y_clf_train, y_clf_test = train_test_split(
    X, y_reg, y_clf, test_size=0.2, random_state=42
)

# -- Scaling ----------------------------------------------------------------
scaler = StandardScaler()
X_train_sc = scaler.fit_transform(X_train)
X_test_sc = scaler.transform(X_test)

# -- Random Forest Regressor ------------------------------------------------
print("\n[3/5] Training Random Forest Regressor...")
rf_model = RandomForestRegressor(n_estimators=200, max_depth=15, random_state=42, n_jobs=-1)
rf_model.fit(X_train_sc, y_reg_train)

rf_preds = rf_model.predict(X_test_sc)
rf_mae = mean_absolute_error(y_reg_test, rf_preds)
rf_r2 = r2_score(y_reg_test, rf_preds)
print(f"   RF MAE: {rf_mae:.3f} hours | R2 Score: {rf_r2:.4f}")

cv_scores = cross_val_score(rf_model, X_train_sc, y_reg_train, cv=5, scoring="r2")
print(f"   Cross-val R2 (5-fold): {cv_scores.mean():.4f} +/- {cv_scores.std():.4f}")

# -- Random Forest Classifier -----------------------------------------------
print("\n[4/5] Training Risk Level Classifier...")
rf_clf = RandomForestClassifier(n_estimators=150, random_state=42, n_jobs=-1)
rf_clf.fit(X_train_sc, y_clf_train)
clf_preds = rf_clf.predict(X_test_sc)
print(f"   Accuracy: {accuracy_score(y_clf_test, clf_preds):.4f}")
print(f"\n   Classification Report:\n{classification_report(y_clf_test, clf_preds, target_names=['low','medium','high'])}")
print(f"\n   Confusion Matrix:\n{confusion_matrix(y_clf_test, clf_preds)}")

# -- XGBoost (if available) -------------------------------------------------
best_model = rf_model
best_score = rf_r2

if USE_XGB:
    print("\n[+] Training XGBoost Regressor...")
    xgb_model = xgb.XGBRegressor(
        n_estimators=300, max_depth=6, learning_rate=0.05,
        subsample=0.8, colsample_bytree=0.8, random_state=42
    )
    xgb_model.fit(X_train_sc, y_reg_train, eval_set=[(X_test_sc, y_reg_test)], verbose=False)
    xgb_preds = xgb_model.predict(X_test_sc)
    xgb_mae = mean_absolute_error(y_reg_test, xgb_preds)
    xgb_r2 = r2_score(y_reg_test, xgb_preds)
    print(f"   XGB MAE: {xgb_mae:.3f} hours | R2 Score: {xgb_r2:.4f}")

    if xgb_r2 > best_score:
        best_model = xgb_model
        best_score = xgb_r2
        print("   [WINNER] XGBoost wins! Saving XGBoost as primary model.")
    else:
        print("   [WINNER] Random Forest wins! Saving RF as primary model.")

# -- Feature Importances ----------------------------------------------------
print("\n[+] Feature Importances (Random Forest):")
importances = rf_model.feature_importances_
for feat, imp in sorted(zip(FEATURES, importances), key=lambda x: -x[1]):
    print(f"   {feat:<25} {imp:.4f}")

# -- Save Models ------------------------------------------------------------
print("\n[5/5] Saving models...")
os.makedirs("models", exist_ok=True)
joblib.dump(best_model, "models/food_safety_model.joblib")
joblib.dump(scaler, "models/scaler.joblib")
joblib.dump(rf_clf, "models/risk_classifier.joblib")

print(f"\n[OK] Models saved to models/")
print(f"   Best Model R2: {best_score:.4f}")
print(f"   Files: food_safety_model.joblib, scaler.joblib, risk_classifier.joblib")
print("\n[DONE] Training complete! FoodBridge AI model is ready.")
