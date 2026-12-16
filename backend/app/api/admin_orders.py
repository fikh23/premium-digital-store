from typing import Literal

from fastapi import APIRouter, Depends, Query, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session, selectinload

from app.api.admin import verify_admin_session
from app.db.session import get_db
from app.models.order import Order

router = APIRouter(
    prefix="/api/admin/orders",
    tags=["admin-orders"],
    dependencies=[Depends(verify_admin_session)],
)


class OrderStatusUpdate(BaseModel):
    status: Literal["paid", "cancelled"]


@router.patch("/{order_number}/status")
def update_order_status(
    order_number: str,
    payload: OrderStatusUpdate,
    db: Session = Depends(get_db),
):
    order = db.query(Order).filter(
        Order.order_number == order_number
    ).with_for_update().first()

    if order is None:
        raise HTTPException(status_code=404, detail="Pesanan tidak ditemukan.")

    if order.status != "pending":
        raise HTTPException(
            status_code=409,
            detail="Hanya pesanan pending yang dapat diubah.",
        )

    order.status = payload.status

    try:
        db.commit()
        db.refresh(order)
    except Exception:
        db.rollback()
        raise

    return {
        "order_number": order.order_number,
        "status": order.status,
        "message": "Status pesanan berhasil diperbarui.",
    }


@router.get("")
def list_admin_orders(
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
):
    total = db.query(Order).count()

    orders = (
        db.query(Order)
        .options(selectinload(Order.items))
        .order_by(Order.created_at.desc(), Order.id.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )

    return {
        "total": total,
        "limit": limit,
        "offset": offset,
        "orders": [
            {
                "order_number": order.order_number,
                "customer_name": order.customer_name,
                "customer_email": order.customer_email,
                "total_amount": order.total_amount,
                "status": order.status,
                "created_at": order.created_at.isoformat(),
                "items": [
                    {
                        "product_name": item.product_name,
                        "quantity": item.quantity,
                        "unit_price": item.unit_price,
                        "line_total": item.line_total,
                    }
                    for item in order.items
                ],
            }
            for order in orders
        ],
    }
