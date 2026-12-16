import secrets
from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session, selectinload
from app.db.session import get_db
from app.models.product import Product
from app.models.order import Order, OrderItem
from app.schemas.order import OrderCreate, OrderRead
from app.models.customer import Customer

router = APIRouter(prefix="/api/orders", tags=["orders"])


def get_optional_customer(
    request: Request,
    db: Session = Depends(get_db),
) -> Customer | None:
    customer_id = request.session.get("customer_id")

    if not isinstance(customer_id, int):
        return None

    customer = db.get(Customer, customer_id)

    if customer is None or not customer.is_active:
        request.session.pop("customer_id", None)
        return None

    return customer


@router.post("", response_model=OrderRead, status_code=201)
def create_order(
    payload: OrderCreate,
    customer: Customer | None = Depends(get_optional_customer),
    db: Session = Depends(get_db),
):
    # Tolak produk berulang agar kuantitas tetap jelas.
    ids = [item.product_id for item in payload.items]
    if len(ids) != len(set(ids)):
        raise HTTPException(status_code=422, detail="Produk yang sama tidak boleh dikirim berulang.")

    products = db.query(Product).filter(
        Product.id.in_(ids), Product.is_active.is_(True)
    ).all()
    product_by_id = {product.id: product for product in products}

    if len(product_by_id) != len(ids):
        raise HTTPException(status_code=400, detail="Ada produk yang tidak tersedia.")

    order_items = []
    total = 0
    for item in payload.items:
        product = product_by_id[item.product_id]
        line_total = product.price * item.quantity
        total += line_total
        order_items.append(OrderItem(
            product_id=product.id,
            product_name=product.name,
            quantity=item.quantity,
            unit_price=product.price,
            line_total=line_total,
        ))

    customer_name = (
        customer.name.strip() if customer else payload.customer_name.strip()
    )
    customer_email = (
        customer.email if customer else str(payload.customer_email).strip().lower()
    )

    order = Order(
        order_number="PDS-" + secrets.token_hex(6).upper(),
        customer_id=customer.id if customer else None,
        customer_name=customer_name,
        customer_email=customer_email,
        total_amount=total,
        status="pending",
        items=order_items,
    )

    if len(order.customer_name) < 2:
        raise HTTPException(status_code=422, detail="Nama pembeli tidak valid.")

    try:
        db.add(order)
        db.commit()
        db.refresh(order)
        db.query(Order).filter(Order.id == order.id).options(
            selectinload(Order.items)
        ).first()
        return order
    except Exception:
        db.rollback()
        raise


@router.get("/{order_number}", response_model=OrderRead)
def get_order(order_number: str, db: Session = Depends(get_db)):
    order = db.query(Order).options(selectinload(Order.items)).filter(
        Order.order_number == order_number
    ).first()
    if not order:
        raise HTTPException(status_code=404, detail="Pesanan tidak ditemukan.")
    return order
