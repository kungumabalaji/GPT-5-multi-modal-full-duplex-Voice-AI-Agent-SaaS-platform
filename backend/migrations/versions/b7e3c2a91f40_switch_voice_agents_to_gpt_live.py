"""switch voice agents to gpt-live

Revision ID: b7e3c2a91f40
Revises: 71c15c95136d
Create Date: 2026-12-28 12:00:00.000000

GPT-Live is the only voice model. Saved voice agents still say
'gpt-realtime', and voices that GPT-Live does not offer (cedar, alloy)
are moved to its default voice, marin.
"""
from typing import Sequence, Union

from alembic import op


# revision identifiers, used by Alembic.
revision: str = 'b7e3c2a91f40'
down_revision: Union[str, Sequence[str], None] = '71c15c95136d'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.execute(
        "UPDATE agents SET model = 'gpt-live-1.2' "
        "WHERE agent_type = 'voice' AND model NOT LIKE 'gpt-live%'"
    )
    op.execute(
        "UPDATE agents SET voice = 'marin' "
        "WHERE agent_type = 'voice' AND (voice IS NULL OR voice IN ('cedar', 'alloy'))"
    )


def downgrade() -> None:
    # Puts the old model name back. The old voice choices cannot be restored.
    op.execute(
        "UPDATE agents SET model = 'gpt-realtime' "
        "WHERE agent_type = 'voice' AND model = 'gpt-live-1.2'"
    )
