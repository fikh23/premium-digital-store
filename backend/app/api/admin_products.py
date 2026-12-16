from typing import Annotated
import re

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, ConfigDict, Field, field_validator
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.admin import verify_admin_session
from app.db.session import get_db
from app.models.product import Product


router = APIRouter(
    prefix="/api/admin/products",
    tags=["admin-products"],
    dependencies=[Depends(verify_admin_session)],
)


class ProductCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    price: int = Field(ge=0)
    description: str = Field(max_length=10000)
    category: str = Field(min_length=1, max_length=60)
    image: str | None = Field(default=None, max_length=500)

    @field_validator("name", "category")
    @classmethod
    def strip_required_text(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Kolom wajib tidak boleh kosong.")
        return value

    @field_validator("image")
    @classmethod
    def normalize_image(cls, value: str | None) -> str | None:
        if value is None or not value.strip():
            return None
        value = value.strip()
        if value.startswith(("https://", "http://")):
            return value

        if re.fullmatch(
            r"/uploads/products/[0-9a-f]{32}\.(?:jpg|png|webp)",
            value,
        ):
            return value

        raise ValueError(
            "Gambar harus berupa URL HTTP/HTTPS atau gambar hasil upload."
        )


class ProductUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: str | None = Field(default=None, min_length=1, max_length=120)
    price: int | None = Field(default=None, ge=0)
    description: str | None = Field(default=None, max_length=10000)
    category: str | None = Field(default=None, min_length=1, max_length=60)
    image: str | None = Field(default=None, max_length=500)

    @field_validator("name", "category")
    @classmethod
    def strip_required_text(cls, value: str | None) -> str | None:
        if value is None:
            return value
        value = value.strip()
        if not value:
            raise ValueError("Kolom wajib tidak boleh kosong.")
        return value

    @field_validator("image")
    @classmethod
    def normalize_image(cls, value: str | None) -> str | None:
        if value is None or not value.strip():
            return None
        value = value.strip()
        if value.startswith(("https://", "http://")):
            return value

        if re.fullmatch(
            r"/uploads/products/[0-9a-f]{32}\.(?:jpg|png|webp)",
            value,
        ):
            return value

        raise ValueError(
            "Gambar harus berupa URL HTTP/HTTPS atau gambar hasil upload."
        )


class ProductActiveUpdate(BaseModel):
    is_active: bool


def product_to_dict(product: Product) -> dict:
    return {
        "id": product.id,
        "name": product.name,
        "price": product.price,
        "description": product.description,
        "category": product.category,
        "image": product.image,
        "delivery_type": product.delivery_type,
        "license_note": product.license_note,
        "is_active": product.is_active,
    }


@router.get("")
def list_admin_products(
    search: Annotated[str | None, Query(max_length=80)] = None,
    db: Session = Depends(get_db),
):
    statement = select(Product).order_by(Product.id.desc())

    if search and search.strip():
        term = f"%{search.strip()}%"
        statement = statement.where(
            Product.name.ilike(term)
            | Product.category.ilike(term)
            | Product.description.ilike(term)
        )

    products = list(db.scalars(statement).all())

    return {
        "total": len(products),
        "products": [product_to_dict(product) for product in products],
    }


@router.post("", status_code=status.HTTP_201_CREATED)
def create_product(
    data: ProductCreate,
    db: Session = Depends(get_db),
):
    product = Product(
        name=data.name,
        price=data.price,
        description=data.description,
        category=data.category,
        image=data.image,
        delivery_type="email",
        license_note="Lisensi resmi / distribusi berizin",
        is_active=True,
    )

    db.add(product)
    db.commit()
    db.refresh(product)

    return product_to_dict(product)


@router.patch("/{product_id}")
def update_product(
    product_id: int,
    data: ProductUpdate,
    db: Session = Depends(get_db),
):
    product = db.get(Product, product_id)

    if product is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Produk tidak ditemukan.",
        )

    changes = data.model_dump(exclude_unset=True)

    for field, value in changes.items():
        setattr(product, field, value)

    db.commit()
    db.refresh(product)

    return product_to_dict(product)


@router.patch("/{product_id}/active")
def set_product_active(
    product_id: int,
    data: ProductActiveUpdate,
    db: Session = Depends(get_db),
):
    product = db.get(Product, product_id)

    if product is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Produk tidak ditemukan.",
        )

    product.is_active = data.is_active
    db.commit()
    db.refresh(product)

    return product_to_dict(product)
