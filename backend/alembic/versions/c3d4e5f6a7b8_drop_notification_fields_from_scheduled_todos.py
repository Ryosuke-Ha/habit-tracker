"""drop notification fields from scheduled_todos

Revision ID: c3d4e5f6a7b8
Revises: b2d3e4f5a6c7
Create Date: 2026-12-18 00:00:00.000000

The scheduled memo Slack notification feature was removed.
The columns added in f2b3c4d5e6a7 are no longer read or written.
"""
from typing import List, Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = 'c3d4e5f6a7b8'
down_revision: Union[str, None] = 'b2d3e4f5a6c7'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

NOTIFICATION_COLUMNS: List[str] = [
    'notification_sent_2',
    'notification_sent_1',
    'notification_offset_2',
    'notification_offset_1',
]


def _existing_columns() -> List[str]:
    inspector = sa.inspect(op.get_bind())
    return [c['name'] for c in inspector.get_columns('scheduled_todos')]


def upgrade() -> None:
    existing = _existing_columns()
    for column in NOTIFICATION_COLUMNS:
        if column in existing:
            op.drop_column('scheduled_todos', column)


def downgrade() -> None:
    existing = _existing_columns()
    if 'notification_offset_1' not in existing:
        op.add_column('scheduled_todos', sa.Column('notification_offset_1', sa.String(), nullable=True))
    if 'notification_offset_2' not in existing:
        op.add_column('scheduled_todos', sa.Column('notification_offset_2', sa.String(), nullable=True))
    if 'notification_sent_1' not in existing:
        op.add_column(
            'scheduled_todos',
            sa.Column('notification_sent_1', sa.Boolean(), nullable=True, server_default='false'),
        )
    if 'notification_sent_2' not in existing:
        op.add_column(
            'scheduled_todos',
            sa.Column('notification_sent_2', sa.Boolean(), nullable=True, server_default='false'),
        )
