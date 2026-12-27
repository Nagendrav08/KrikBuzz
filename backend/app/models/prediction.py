from datetime import datetime

from sqlalchemy import (
    String,
    Integer,
    ForeignKey,
    DateTime,
    UniqueConstraint,
    CheckConstraint,
    func,
)

from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base


class Prediction(Base):

    __tablename__ = "predictions"

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "match_id",
            "innings",
            "over",
            name="uq_user_match_over_prediction",
        ),
        CheckConstraint(
            "bucket IN ('0-5', '6-10', '11+')",
            name="check_prediction_bucket",
        ),
        CheckConstraint(
            "innings >= 1 AND over >= 1",
            name="check_prediction_position",
        ),
    )

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True,
    )

    user_id: Mapped[str] = mapped_column(
        ForeignKey("users.id"),
        index=True,
    )

    match_id: Mapped[str] = mapped_column(
        ForeignKey("matches.id"),
        index=True,
    )

    innings: Mapped[int] = mapped_column(
        Integer,
    )

    over: Mapped[int] = mapped_column(
        Integer,
    )

    bucket: Mapped[str] = mapped_column(
        String(10),
    )

    actual_runs: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True,
    )

    actual_bucket: Mapped[str | None] = mapped_column(
        String(10),
        nullable=True,
    )

    points: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True,
    )

    status: Mapped[str] = mapped_column(
        String(20),
        default="pending",
        server_default="pending",
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
    )

    settled_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )
