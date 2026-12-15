
import uuid

from datetime import datetime, timezone

from sqlalchemy import String, DateTime
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from database.base import Base


class User(Base):

    __tablename__ = "users"

    # Internal unique user ID
    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )

    # Microsoft Entra ID user identifier
    entra_object_id: Mapped[str] = mapped_column(
        String(255),
        unique=True,
        nullable=False,
        index=True
    )

    # User email
    email: Mapped[str] = mapped_column(
        String(320),
        nullable=False,
        index=True
    )

    # User's full name
    full_name: Mapped[str] = mapped_column(
        String(255),
        nullable=False
    )

    # Account status
    status: Mapped[str] = mapped_column(
        String(20),
        default="active",
        nullable=False
    )

    # Account creation time
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    # Account update time
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False
    )
