# ============================================================
# FoodBridge AI - FastAPI Main Application Entry Point
# ============================================================
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
import os, logging

from app.config import settings
from app.database import init_db
from app.routers.auth import router as auth_router
from app.routers.donations import router as donations_router
from app.routers.analytics import analytics_router, ngo_router, admin_router
from app.routers.predictions import router as predictions_router

# ── Logging ────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger("foodbridge")

# ── Rate Limiter ───────────────────────────────────────────
limiter = Limiter(key_func=get_remote_address)

# ── FastAPI App ────────────────────────────────────────────
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description=(
        "AI-powered food waste reduction platform connecting donors with NGOs. "
        "Aligns with SDG 2, 11, 12, and 17."
    ),
    docs_url="/docs",
    redoc_url="/redoc",
)

# ── Rate Limiting Middleware ───────────────────────────────
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# ── CORS ───────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Static Files (uploaded images) ────────────────────────
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

# ── Routers ────────────────────────────────────────────────
app.include_router(auth_router,        prefix="/api/v1")
app.include_router(donations_router,   prefix="/api/v1")
app.include_router(predictions_router, prefix="/api/v1")
app.include_router(analytics_router,   prefix="/api/v1")
app.include_router(ngo_router,         prefix="/api/v1")
app.include_router(admin_router,       prefix="/api/v1")


# ── Startup Event ──────────────────────────────────────────
@app.on_event("startup")
async def startup():
    logger.info("🚀 FoodBridge AI starting up...")
    init_db()
    _seed_initial_data()
    logger.info("✅ Database initialized")


def _seed_initial_data():
    """Seed admin account and sample NGOs on first run."""
    from app.database import SessionLocal
    from app.models import User, UserRole, NGOProfile
    from app.utils.security import hash_password

    db = SessionLocal()
    try:
        # Admin account
        if not db.query(User).filter(User.email == "admin@foodbridge.ai").first():
            admin = User(
                full_name="FoodBridge Admin",
                email="admin@foodbridge.ai",
                hashed_password=hash_password("Admin@1234"),
                role=UserRole.admin,
                city="Mumbai",
                latitude=19.0760,
                longitude=72.8777,
                is_active=True,
            )
            db.add(admin)
            logger.info("✅ Admin account seeded: admin@foodbridge.ai / Admin@1234")

        # Sample NGOs
        sample_ngos = [
            {
                "full_name": "Akshaya Patra Foundation",
                "email": "akshaya@foodbridge.ai",
                "org": "Akshaya Patra Foundation",
                "city": "Mumbai",
                "lat": 19.0596, "lng": 72.8295,
            },
            {
                "full_name": "Robin Hood Army",
                "email": "robinhood@foodbridge.ai",
                "org": "Robin Hood Army",
                "city": "Delhi",
                "lat": 28.6139, "lng": 77.2090,
            },
            {
                "full_name": "Feeding India",
                "email": "feeding@foodbridge.ai",
                "org": "Feeding India",
                "city": "Bangalore",
                "lat": 12.9716, "lng": 77.5946,
            },
            {
                "full_name": "No Food Waste",
                "email": "nofoodwaste@foodbridge.ai",
                "org": "No Food Waste",
                "city": "Chennai",
                "lat": 13.0827, "lng": 80.2707,
            },
        ]

        for ngo_data in sample_ngos:
            if not db.query(User).filter(User.email == ngo_data["email"]).first():
                ngo_user = User(
                    full_name=ngo_data["full_name"],
                    email=ngo_data["email"],
                    hashed_password=hash_password("Ngo@1234"),
                    role=UserRole.ngo,
                    organization_name=ngo_data["org"],
                    organization_type="Food Bank",
                    city=ngo_data["city"],
                    latitude=ngo_data["lat"],
                    longitude=ngo_data["lng"],
                    is_active=True,
                )
                db.add(ngo_user)
                db.flush()
                db.add(NGOProfile(
                    user_id=ngo_user.id,
                    capacity_per_day=200,
                    food_types_accepted=["veg", "non-veg"],
                    operational_hours="8AM-8PM",
                    is_available=True,
                ))
        db.commit()
        logger.info("✅ Sample NGOs seeded")
    except Exception as e:
        logger.error(f"Seeding failed: {e}")
        db.rollback()
    finally:
        db.close()


# ── Health Check ───────────────────────────────────────────
@app.get("/")
def root():
    return {
        "message": "🌱 FoodBridge AI API is running",
        "version": settings.APP_VERSION,
        "docs": "/docs",
        "status": "healthy",
    }


@app.get("/health")
def health():
    return {"status": "ok", "service": settings.APP_NAME}
