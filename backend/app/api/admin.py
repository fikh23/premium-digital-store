import secrets

from fastapi import APIRouter, HTTPException, Request, status
from pydantic import BaseModel, Field
from pwdlib import PasswordHash

from app.core.config import settings

router = APIRouter(prefix="/api/admin", tags=["admin"])
password_hasher = PasswordHash.recommended()


class AdminLogin(BaseModel):
    username: str = Field(min_length=1, max_length=80)
    password: str = Field(min_length=1, max_length=256)


def verify_admin_session(request: Request) -> str:
    username = request.session.get("admin_username")

    if (
        not isinstance(username, str)
        or not settings.admin_username
        or not secrets.compare_digest(username, settings.admin_username)
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Silakan login sebagai admin.",
        )

    return username


@router.post("/login")
def admin_login(data: AdminLogin, request: Request):
    if not settings.admin_username or not settings.admin_password_hash:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Konfigurasi admin belum lengkap.",
        )

    username_ok = secrets.compare_digest(
        data.username, settings.admin_username
    )

    try:
        password_ok = password_hasher.verify(
            data.password, settings.admin_password_hash
        )
    except Exception:
        password_ok = False

    if not username_ok or not password_ok:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Username atau password salah.",
        )

    request.session.clear()
    request.session["admin_username"] = settings.admin_username

    return {"message": "Login admin berhasil."}


@router.get("/me")
def admin_me(request: Request):
    username = verify_admin_session(request)
    return {"authenticated": True, "username": username}


@router.post("/logout")
def admin_logout(request: Request):
    request.session.clear()
    return {"message": "Logout berhasil."}
