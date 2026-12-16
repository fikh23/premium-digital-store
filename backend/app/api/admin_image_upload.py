from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status

from app.api.admin import verify_admin_session

router = APIRouter(
    prefix="/api/admin/products",
    tags=["admin-product-images"],
    dependencies=[Depends(verify_admin_session)],
)

UPLOAD_DIR = Path(__file__).resolve().parents[2] / "uploads" / "products"
MAX_FILE_SIZE = 5 * 1024 * 1024

ALLOWED_TYPES = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
}


@router.post("/upload-image", status_code=status.HTTP_201_CREATED)
async def upload_product_image(file: UploadFile = File(...)):
    extension = ALLOWED_TYPES.get(file.content_type or "")

    if extension is None:
        raise HTTPException(
            status_code=400,
            detail="Format gambar harus JPEG, PNG, atau WebP.",
        )

    content = await file.read(MAX_FILE_SIZE + 1)

    if not content:
        raise HTTPException(status_code=400, detail="File gambar kosong.")

    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="Ukuran gambar maksimal 5 MB.",
        )

    # Periksa signature dasar file, bukan hanya nama atau MIME dari browser.
    signatures = {
        ".jpg": lambda data: data.startswith(b"\xff\xd8\xff"),
        ".png": lambda data: data.startswith(b"\x89PNG\r\n\x1a\n"),
        ".webp": lambda data: (
            len(data) >= 12
            and data.startswith(b"RIFF")
            and data[8:12] == b"WEBP"
        ),
    }

    if not signatures[extension](content):
        raise HTTPException(
            status_code=400,
            detail="Isi file tidak cocok dengan format gambar yang dipilih.",
        )

    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    filename = f"{uuid4().hex}{extension}"
    destination = UPLOAD_DIR / filename

    try:
        destination.write_bytes(content)
    except OSError:
        raise HTTPException(
            status_code=500,
            detail="Gambar gagal disimpan di server.",
        )

    return {"image": f"/uploads/products/{filename}"}
