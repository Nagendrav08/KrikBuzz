from datetime import datetime

from sqlalchemy import (
    String,
    Integer,
    Boolean,
    Text,
    DateTime,
    ForeignKey,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base


class Ball(Base):
    __tablename__ = "balls"

    __table_args__ = (
        UniqueConstraint(
            "match_id",
            "seq",
            name="uq_match_ball_seq",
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

    seq: Mapped[int] = mapped_column(Integer)

    innings: Mapped[int] = mapped_column(Integer)

    over: Mapped[int] = mapped_column(Integer)

    ball_number: Mapped[int] = mapped_column(Integer)

    batter: Mapped[str] = mapped_column(String(100))

    bowler: Mapped[str] = mapped_column(String(100))

    runs: Mapped[int] = mapped_column(
        Integer,
        default=0,
    )

    extras: Mapped[int] = mapped_column(
        Integer,
        default=0,
    )

    extra_type: Mapped[str | None] = mapped_column(
        String(20),
        nullable=True,
    )

    is_wicket: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
    )

    is_legal: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
    )

    commentary: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
    )
