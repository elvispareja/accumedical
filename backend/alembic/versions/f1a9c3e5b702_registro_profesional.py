"""Registro profesional y especialidad del médico (18/11/2026)

Revision ID: f1a9c3e5b702
Revises: d3a8f6c2e917
Create Date: 2026-11-18

Decisión del usuario: el número de registro profesional del médico (MSP/ACESS)
va en su ficha de usuario, en admin; la receta de la teleconsulta lo lleva. Se
publica a la central con el resto de la ficha (fichas.py).
"""

import sqlalchemy as sa
from alembic import op

revision = "f1a9c3e5b702"
down_revision = "d3a8f6c2e917"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("users", sa.Column("registro_profesional", sa.String(30)))
    op.add_column("users", sa.Column("especialidad", sa.String(120)))


def downgrade() -> None:
    op.drop_column("users", "especialidad")
    op.drop_column("users", "registro_profesional")
