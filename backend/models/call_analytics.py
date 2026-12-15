
import uuid
from datetime import datetime, timezone

from sqlalchemy import (
    Column,
    Integer,
    Float,
    Boolean,
    DateTime,
    ForeignKey,
)
from sqlalchemy.dialects.postgresql import UUID

from database.base import Base


class CallAnalytics(Base):
    __tablename__ = "call_analytics"

    id = Column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )

    call_id = Column(
        UUID(as_uuid=True),
        ForeignKey("calls.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
        index=True
    )

    total_messages = Column(Integer, default=0, nullable=False)

    user_messages = Column(Integer, default=0, nullable=False)

    agent_messages = Column(Integer, default=0, nullable=False)

    average_response_time = Column(Float, nullable=True)

    success = Column(Boolean, default=False, nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )
