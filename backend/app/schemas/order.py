from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class OrderItemCreate(BaseModel):
    product_id: int = Field(gt=0)
    quantity: int = Field(gt=0, le=99)


class OrderCreate(BaseModel):
    customer_name: str = Field(min_length=2, max_length=120)
    customer_email: EmailStr
    items: list[OrderItemCreate] = Field(min_length=1, max_length=50)


class OrderItemRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    product_id: int
    product_name: str
    quantity: int
    unit_price: int
    line_total: int


class OrderRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    order_number: str
    customer_name: str
    customer_email: str
    total_amount: int
    status: str
    items: list[OrderItemRead]


class CustomerOrderRead(OrderRead):
    created_at: datetime
