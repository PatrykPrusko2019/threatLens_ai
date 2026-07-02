"""add mfa method to users

Revision ID: f38074f42ed2
Revises: 64e7bda474bb
Create Date: 2026-07-02 20:28:08.999259

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'f38074f42ed2'
down_revision: Union[str, Sequence[str], None] = '64e7bda474bb'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "users",
       sa.Column(
           "mfa_method",
           sa.String(length=50),
           server_default="password",
           nullable=False,
       ),
    )


def downgrade() -> None:
    op.drop_column("users", "mfa_method")
