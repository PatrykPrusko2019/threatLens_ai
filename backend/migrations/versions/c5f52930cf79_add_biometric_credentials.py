"""add biometric credentials

Revision ID: c5f52930cf79
Revises: f38074f42ed2
Create Date: 2026-07-05 11:45:39.176988

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'c5f52930cf79'
down_revision: Union[str, Sequence[str], None] = 'f38074f42ed2'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "biometric_credentials",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("credential_type", sa.String(length=50), nullable=False),
        sa.Column("sample_hash", sa.String(length=128), nullable=False),
        sa.Column("sample_preview", sa.Text(), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["users.id"],
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id"),
    )

    op.create_index(
        op.f("ix_biometric_credentials_id"),
        "biometric_credentials",
        ["id"],
        unique=False,
    )

    op.create_index(
        op.f("ix_biometric_credentials_user_id"),
        "biometric_credentials",
        ["user_id"],
        unique=False,
    )


def downgrade() -> None:
    op.drop_index(
        op.f("ix_biometric_credentials_user_id"),
        table_name="biometric_credentials",
    )

    op.drop_index(
        op.f("ix_biometric_credentials_id"),
        table_name="biometric_credentials",
    )

    op.drop_table("biometric_credentials")
