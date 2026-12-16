from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from starlette.middleware.sessions import SessionMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy import select

from app.api.products import router as products_router
from app.api.orders import router as orders_router
from app.api.admin import router as admin_router
from app.api.customer_auth import router as customer_auth_router
from app.api.admin_orders import router as admin_orders_router
from app.api.admin_products import router as admin_products_router
from app.api.admin_image_upload import router as admin_image_upload_router
from app.core.config import settings
from app.db.session import Base, SessionLocal, engine
from app.models.product import Product

PROJECT_ROOT = Path(__file__).resolve().parents[2]
FRONTEND_DIR = PROJECT_ROOT / "frontend"

SAMPLE_PRODUCTS = [
    {
        "name": "AI Productivity License",
        "category": "AI & Produktivitas",
        "description": "Lisensi layanan produktivitas berbasis AI dari penyedia resmi.",
        "price": 99000,
        "delivery_type": "email",
        "license_note": "Contoh katalog; ganti dengan produk dan lisensi yang benar-benar tersedia.",
        "is_active": True,
    },
    {
        "name": "Creative Design Toolkit",
        "category": "Desain & Kreatif",
        "description": "Paket aset digital untuk kebutuhan desain dan konten kreatif.",
        "price": 79000,
        "delivery_type": "email",
        "license_note": "Pastikan hak distribusi aset mengizinkan penjualan kembali.",
        "is_active": True,
    },
    {
        "name": "Developer Tools License",
        "category": "Developer & Cloud",
        "description": "Lisensi tools pengembangan untuk alur kerja developer.",
        "price": 149000,
        "delivery_type": "email",
        "license_note": "Gunakan lisensi resmi dan sesuai syarat penyedia.",
        "is_active": True,
    },
    {
        "name": "Business Analytics Template",
        "category": "Bisnis & Analitik",
        "description": "Template digital untuk membantu memantau metrik bisnis.",
        "price": 49000,
        "delivery_type": "email",
        "license_note": "Produk contoh; ganti dengan file milik sendiri atau berizin.",
        "is_active": True,
    },
]


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Starter convenience for local development. Use Alembic migrations in production.
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        if db.scalar(select(Product.id).limit(1)) is None:
            db.add_all(Product(**item) for item in SAMPLE_PRODUCTS)
            db.commit()
    yield


app = FastAPI(title=settings.app_name, version="0.1.0", lifespan=lifespan)
app.add_middleware(
    SessionMiddleware,
    secret_key=settings.admin_session_secret,
    session_cookie="premium_admin_session",
    same_site="lax",
    https_only=settings.admin_cookie_secure,
    max_age=3600,
)
app.include_router(products_router)
app.include_router(orders_router)
app.include_router(customer_auth_router)
app.include_router(admin_router)
app.include_router(admin_orders_router)
app.include_router(admin_products_router)
app.include_router(admin_image_upload_router)
app.mount("/static", StaticFiles(directory=FRONTEND_DIR), name="static")

UPLOADS_DIR = Path(__file__).resolve().parent.parent / "uploads"
UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=UPLOADS_DIR), name="uploads")


@app.get("/api/health", tags=["system"])
def health_check():
    return {"status": "ok", "app": settings.app_name}


@app.get("/", include_in_schema=False)
def home():
    return FileResponse(FRONTEND_DIR / "index.html")


@app.get("/account", include_in_schema=False)
def customer_dashboard_page():
    return FileResponse(FRONTEND_DIR / "account.html")


@app.get("/admin", include_in_schema=False)
def admin_page():
    return FileResponse(FRONTEND_DIR / "admin.html")
