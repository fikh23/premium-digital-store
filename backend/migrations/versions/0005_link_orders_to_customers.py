"""Link orders to customer accounts.

Revision ID: 0005_link_orders_to_customers
Revises: 0004_create_customers
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "0005_link_orders_to_customers"
down_revision: Union[str, None] = "0004_create_customers"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "orders",
        sa.Column("customer_id", sa.Integer(), nullable=True),
    )
    op.create_index(
        "ix_orders_customer_id",
        "orders",
        ["customer_id"],
        unique=False,
    )
    op.create_foreign_key(
        "fk_orders_customer_id_customers",
        "orders",
        "customers",
        ["customer_id"],
        ["id"],
        ondelete="SET NULL",
    )


def downgrade() -> None:
    op.drop_constraint(
        "fk_orders_customer_id_customers",
        "orders",
        type_="foreignkey",
    )
    op.drop_index("ix_orders_customer_id", table_name="orders")
    op.drop_column("orders", "customer_id")
