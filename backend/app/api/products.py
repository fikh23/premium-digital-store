from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.product import Product
from app.schemas.product import ProductRead

router = APIRouter(prefix="/api/products", tags=["products"])


@router.get("", response_model=list[ProductRead])
def list_products(
    search: str | None = Query(default=None, max_length=80),
    category: str | None = Query(default=None, max_length=60),
    db: Session = Depends(get_db),
):
    statement = select(Product).where(Product.is_active.is_(True)).order_by(Product.id)
    if search:
        term = f"%{search.strip()}%"
        statement = statement.where(or_(Product.name.ilike(term), Product.description.ilike(term)))
    if category and category.lower() != "semua":
        statement = statement.where(Product.category == category)
    return list(db.scalars(statement).all())


@router.get("/{product_id}", response_model=ProductRead)
def get_product(product_id: int, db: Session = Depends(get_db)):
    product = db.get(Product, product_id)
    if not product or not product.is_active:
        raise HTTPException(status_code=404, detail="Produk tidak ditemukan")
    return product
