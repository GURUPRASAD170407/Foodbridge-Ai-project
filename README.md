# 🌱 FoodBridge AI

> **AI-Powered Food Waste Reduction Platform** — Connecting food donors with NGOs to fight hunger.

[![Python](https://img.shields.io/badge/Python-3.10+-blue)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.111-green)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18.3-blue)](https://reactjs.org)
[![SDG Aligned](https://img.shields.io/badge/SDG-2%20%7C%2011%20%7C%2012%20%7C%2017-yellow)](https://sdgs.un.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-green)](LICENSE)

---

## 📌 What is FoodBridge AI?

FoodBridge AI is a full-stack, AI-powered platform that bridges the gap between organizations with surplus food (restaurants, hostels, bakeries, event venues) and NGOs/food banks that need it.

### 🎯 Core Capabilities

| Feature | Technology |
|---|---|
| AI Spoilage Prediction | Random Forest + XGBoost |
| Smart NGO Matching | Haversine + Weighted Scoring |
| Real-time Tracking | REST Polling / WebSocket-ready |
| Interactive Maps | Leaflet.js + OpenStreetMap |
| Analytics Dashboards | Recharts |
| Authentication | JWT + bcrypt |
| QR Pickup Verification | qrcode library |

---

## 🚀 Quick Start

### Prerequisites
- Python 3.10+
- Node.js 18+
- pip

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/foodbridge-ai.git
cd foodbridge-ai
```

### 2. Setup & Train the ML Model

```bash
cd ml
pip install -r requirements.txt
python generate_dataset.py    # Creates 5000-row synthetic dataset
python train.py               # Trains RF + XGBoost, saves model
```

### 3. Start the Backend

```bash
cd backend
pip install -r requirements.txt
python run.py
# API runs at: http://localhost:8000
# Docs at: http://localhost:8000/docs
```

### 4. Start the Frontend

```bash
cd frontend
npm install
npm run dev
# App runs at: http://localhost:5173
```

---

## 🔑 Default Demo Accounts

| Role | Email | Password |
|---|---|---|
| Admin | admin@foodbridge.ai | Admin@1234 |
| NGO (Akshaya Patra) | akshaya@foodbridge.ai | Ngo@1234 |
| NGO (Robin Hood Army) | robinhood@foodbridge.ai | Ngo@1234 |

> Register a new **Donor** account to test the full donation flow.

---

## 🧠 AI/ML Module

**Model:** Random Forest Regressor (+ XGBoost if installed)

**Inputs:**
- Food type, Veg/Non-veg
- Storage method (room temp / refrigerated / frozen)
- Packaging type
- Ambient temperature (°C)
- Humidity (%)
- Quantity (kg)
- Hours since cooked

**Outputs:**
- `predicted_safe_hours` — safe consumption window in hours
- `risk_level` — Low / Medium / High
- `recommendation` — actionable text
- `confidence_score` — model confidence (0-1)
- `carbon_impact_kg` — CO₂ emissions prevented
- `people_that_can_be_fed` — estimated meals

---

## 🗂️ Project Structure

```
foodbridge-ai/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app entry
│   │   ├── config.py            # Settings
│   │   ├── database.py          # SQLAlchemy setup
│   │   ├── models/              # DB models
│   │   ├── schemas/             # Pydantic schemas
│   │   ├── routers/             # API endpoints
│   │   │   ├── auth.py
│   │   │   ├── donations.py
│   │   │   ├── predictions.py
│   │   │   └── analytics.py
│   │   ├── services/
│   │   │   ├── ml_service.py    # ML integration
│   │   │   └── matching_service.py  # NGO matching
│   │   └── utils/
│   │       └── security.py      # JWT utilities
│   ├── requirements.txt
│   └── run.py
│
├── ml/
│   ├── generate_dataset.py      # Synthetic data generator
│   ├── train.py                 # Model training script
│   ├── dataset/                 # Generated CSV
│   └── models/                  # Saved .joblib models
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Landing.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── DonorDashboard.jsx
│   │   │   ├── NGODashboard.jsx
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── AddFoodListing.jsx
│   │   │   ├── MapPage.jsx
│   │   │   ├── Analytics.jsx
│   │   │   ├── Tracking.jsx
│   │   │   └── About.jsx
│   │   ├── context/AuthContext.jsx
│   │   ├── services/api.js
│   │   ├── components/common/Navbar.jsx
│   │   ├── App.jsx
│   │   └── index.css
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
│
└── docs/
    └── README.md
```

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/auth/register` | Register new user |
| POST | `/api/v1/auth/login` | Login, get JWT |
| GET | `/api/v1/auth/me` | Get current user |

### Donations
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/donations/` | Create donation (multipart) |
| GET | `/api/v1/donations/` | List donations |
| GET | `/api/v1/donations/{id}` | Get single donation |
| GET | `/api/v1/donations/{id}/match` | Get matching NGOs |
| GET | `/api/v1/donations/{id}/tracking` | Tracking timeline |
| PATCH | `/api/v1/donations/{id}/status` | Update status |

### AI Prediction
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/predict/` | Run ML prediction |

### Analytics
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/analytics/summary` | Platform summary |
| GET | `/api/v1/analytics/weekly-trend` | 7-day trend |
| GET | `/api/v1/analytics/by-category` | By food type |
| GET | `/api/v1/analytics/by-city` | Top cities |
| GET | `/api/v1/analytics/risk-distribution` | Risk breakdown |
| GET | `/api/v1/analytics/map-data` | Map coordinates |

### NGO
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/ngo/dashboard` | NGO dashboard |
| POST | `/api/v1/ngo/pickup/{id}` | Accept pickup |
| POST | `/api/v1/ngo/confirm/{id}` | Confirm delivery |

### Admin
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/admin/users` | All users |
| PATCH | `/api/v1/admin/users/{id}/toggle` | Activate/deactivate |
| GET | `/api/v1/admin/donations/all` | All donations |

---

## 🗃️ Database Schema

```
Users ──────────────────────────────────────────────
  id, full_name, email, hashed_password, role
  organization_name, city, latitude, longitude

NGOProfiles ────────────────────────────────────────
  user_id → Users, capacity_per_day, food_types_accepted
  is_available, current_workload, total_pickups, rating

Donations ──────────────────────────────────────────
  donor_id → Users, food_name, food_type, quantity_kg
  cooked_at, storage_method, ambient_temperature
  status, risk_level, safe_hours_remaining, qr_code_url

PickupRequests ─────────────────────────────────────
  donation_id → Donations, ngo_user_id → Users
  status, match_score, estimated_distance_km

AIPredictions ──────────────────────────────────────
  donation_id → Donations, predicted_safe_hours
  risk_level, confidence_score

TrackingLogs ───────────────────────────────────────
  donation_id → Donations, status, message, timestamp
```

---

## 🌍 Deployment

### Frontend → Vercel
```bash
cd frontend
npm run build
# Push to GitHub → Import in Vercel
# Set VITE_API_URL=https://your-backend.onrender.com/api/v1
```

### Backend → Render
```
Build Command: pip install -r requirements.txt
Start Command: uvicorn app.main:app --host 0.0.0.0 --port 8000
Environment Variables:
  DATABASE_URL=postgresql://...  (from Supabase)
  SECRET_KEY=your-production-key
```

### Database → Supabase (PostgreSQL)
```
1. Create project on supabase.com
2. Get connection string
3. Set DATABASE_URL in backend .env
4. SQLAlchemy auto-creates tables on startup
```

---

## 🛡️ Security Features

- ✅ JWT Authentication (HS256)
- ✅ bcrypt password hashing
- ✅ Role-based access control (donor/ngo/admin)
- ✅ Rate limiting (slowapi)
- ✅ Input validation (Pydantic)
- ✅ SQL injection prevention (SQLAlchemy ORM)
- ✅ CORS whitelisting
- ✅ File upload validation

---

## 📊 SDG Alignment

| SDG | Goal | FoodBridge Impact |
|---|---|---|
| **SDG 2** | Zero Hunger | Redirects surplus food to NGOs |
| **SDG 11** | Sustainable Cities | Maps and reduces urban food waste |
| **SDG 12** | Responsible Consumption | AI prevents premature food disposal |
| **SDG 17** | Partnerships | Connects donors, NGOs & communities |

---

## 📝 License

MIT License — Free to use, modify, and distribute.

---

*Built with ❤️ for a hunger-free, waste-free world.*
