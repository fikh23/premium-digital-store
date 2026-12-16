from sqlalchemy import Boolean, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.db.session import Base


class Product(Base):
    __tablename__ = "products"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(120), nullable=False, index=True)
    category: Mapped[str] = mapped_column(String(60), nullable=False, index=True)
    description: Mapped[str] = mapped_column(Text, nullable=False, default="")
    image: Mapped[str | None] = mapped_column(String(500), nullable=True, default=None)
    price: Mapped[int] = mapped_column(Integer, nullable=False, default=0)  # IDR, integer rupiah
    delivery_type: Mapped[str] = mapped_column(String(30), nullable=False, default="email")
    license_note: Mapped[str] = mapped_column(String(180), nullable=False, default="Lisensi resmi / distribusi berizin")
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
