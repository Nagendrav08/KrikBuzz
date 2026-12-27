from datetime import datetime

from sqlalchemy import (
    Integer,
    String,
    Text,
    ForeignKey,
    DateTime,
    CheckConstraint,
    func,
)

from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base


class ChatMessage(Base):

    __tablename__ = "chat_messages"

    __table_args__ = (
        CheckConstraint(
            "char_length(text) BETWEEN 1 AND 500",
            name="check_chat_message_length",
        ),
    )

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True,
    )

    match_id: Mapped[str] = mapped_column(
        ForeignKey("matches.id"),
        index=True,
    )

    user_id: Mapped[str] = mapped_column(
        ForeignKey("users.id"),
        index=True,
    )

    text: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    moderation_status: Mapped[str] = mapped_column(
        String(20),
        default="approved",
        server_default="approved",
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
    )
