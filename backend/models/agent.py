
import uuid

from datetime import datetime, timezone

from sqlalchemy import (
    String,
    Text,
    Float,
    Integer,
    DateTime,
    ForeignKey,
    CheckConstraint
)

from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from database.base import Base


class Agent(Base):

    __tablename__ = "agents"

    __table_args__ = (
        CheckConstraint(
            "temperature >= 0 AND temperature <= 1",
            name="check_agent_temperature"
        ),
        CheckConstraint(
            "agent_type IN ('voice', 'text_chat', 'text_to_sql')",
            name="check_agent_type"
        ),
        CheckConstraint(
            "status IN ('draft', 'published', 'archived')",
            name="check_agent_status"
        ),
    )

    # Unique agent ID
    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )

    # Organisation that owns the agent
    tenant_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("tenants.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    # Agent name
    name: Mapped[str] = mapped_column(
        String(255),
        nullable=False
    )

    # Agent description
    description: Mapped[str | None] = mapped_column(
        Text,
        nullable=True
    )

    # Agent type
    agent_type: Mapped[str] = mapped_column(
        String(30),
        nullable=False
    )

    # AI model identifier
    model: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    # Voice provider voice ID
    voice: Mapped[str | None] = mapped_column(
        String(100),
        nullable=True
    )

    # Agent system instructions
    system_prompt: Mapped[str] = mapped_column(
        Text,
        nullable=False
    )

    # Agent language
    language: Mapped[str] = mapped_column(
        String(20),
        default="en-GB",
        nullable=False
    )

    # AI response randomness
    temperature: Mapped[float] = mapped_column(
        Float,
        default=0.7,
        nullable=False
    )

    # Source template ID (optional)
    template_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        nullable=True
    )

    # Agent publication status
    status: Mapped[str] = mapped_column(
        String(20),
        default="draft",
        nullable=False
    )

    # Agent configuration version
    version: Mapped[int] = mapped_column(
        Integer,
        default=1,
        nullable=False
    )

    # User who created the agent
    created_by: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id"),
        nullable=False
    )

    # Creation timestamp
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    # Last update timestamp
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False
    )
