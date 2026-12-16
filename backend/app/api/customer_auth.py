import secrets

from fastapi import APIRouter, Depends, HTTPException, Request, status
from pydantic import BaseModel, ConfigDict, EmailStr, Field
from pwdlib import PasswordHash
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.db.session import get_db
from app.models.customer import Customer
from app.models.order import Order
from app.schemas.order import CustomerOrderRead

router = APIRouter(prefix="/api/customer", tags=["customer"])
password_hasher = PasswordHash.recommended()


class CustomerRegister(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class CustomerLogin(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class CustomerRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: EmailStr
    is_active: bool


def get_current_customer(
    request: Request,
    db: Session = Depends(get_db),
) -> Customer:
    customer_id = request.session.get("customer_id")

    if not isinstance(customer_id, int):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Silakan login sebagai pelanggan.",
        )

    customer = db.get(Customer, customer_id)

    if customer is None or not customer.is_active:
        request.session.pop("customer_id", None)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Sesi pelanggan tidak valid. Silakan login kembali.",
        )

    return customer


@router.post("/register", response_model=CustomerRead, status_code=201)
def register_customer(
    data: CustomerRegister,
    db: Session = Depends(get_db),
):
    email = str(data.email).strip().lower()

    existing_customer = db.scalar(
        select(Customer).where(Customer.email == email)
    )

    if existing_customer:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email sudah terdaftar.",
        )

    customer = Customer(
        name=data.name.strip(),
        email=email,
        password_hash=password_hasher.hash(data.password),
        is_active=True,
    )

    db.add(customer)

    try:
        db.commit()
        db.refresh(customer)
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Registrasi gagal. Periksa kembali email dan data yang dimasukkan.",
        )

    return customer


@router.post("/login")
def login_customer(
    data: CustomerLogin,
    request: Request,
    db: Session = Depends(get_db),
):
    email = str(data.email).strip().lower()

    customer = db.scalar(
        select(Customer).where(Customer.email == email)
    )

    password_ok = False
    if customer is not None:
        try:
            password_ok = password_hasher.verify(
                data.password, customer.password_hash
            )
        except Exception:
            password_ok = False

    if (
        customer is None
        or not password_ok
        or not customer.is_active
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email atau password salah.",
        )

    # Pertahankan kunci session admin yang mungkin sudah ada.
    request.session["customer_id"] = customer.id

    return {
        "message": "Login pelanggan berhasil.",
        "customer": CustomerRead.model_validate(customer).model_dump(),
    }


@router.get("/me", response_model=CustomerRead)
def customer_profile(
    customer: Customer = Depends(get_current_customer),
):
    return customer


@router.get("/orders", response_model=list[CustomerOrderRead])
def customer_order_history(
    customer: Customer = Depends(get_current_customer),
    db: Session = Depends(get_db),
):
    return (
        db.query(Order)
        .options(selectinload(Order.items))
        .filter(Order.customer_id == customer.id)
        .order_by(Order.created_at.desc(), Order.id.desc())
        .all()
    )


@router.post("/logout")
def logout_customer(request: Request):
    request.session.pop("customer_id", None)
    return {"message": "Logout pelanggan berhasil."}
