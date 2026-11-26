"""Horas extra para presentar el reembolso después de vencida la receta (26/11/2026)

Revision ID: a7c2e9f4b316
Revises: f1a9c3e5b702
Create Date: 2026-11-26

Pedido del usuario: «si la receta dura 72 horas, el bróker tiene 24 horas más (el cliente pudo comprar en
la hora 71 y el bróker tardar en presentarlo). Tiene que ser manual: desde admin alguien coloca esa hora».
Va en el producto, junto a la vigencia de la receta, y se replica a la central. Nulo = sin horas extra.
"""

import sqlalchemy as sa
from alembic import op

revision = "a7c2e9f4b316"
down_revision = "f1a9c3e5b702"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("aseguradora_productos", sa.Column("horas_extra_reembolso", sa.Integer(), nullable=True))
    op.create_check_constraint(
        "horas_extra_reembolso", "aseguradora_productos",
        "horas_extra_reembolso IS NULL OR horas_extra_reembolso BETWEEN 0 AND 720")
    op.create_check_constraint(
        "extra_reembolso_con_farmacia", "aseguradora_productos",
        "'farmacia' = ANY(servicios) OR horas_extra_reembolso IS NULL")


def downgrade() -> None:
    op.drop_constraint("ck_aseguradora_productos_extra_reembolso_con_farmacia", "aseguradora_productos",
                       type_="check")
    op.drop_constraint("ck_aseguradora_productos_horas_extra_reembolso", "aseguradora_productos", type_="check")
    op.drop_column("aseguradora_productos", "horas_extra_reembolso")
