from datetime import datetime

from sqlalchemy import String, Integer, DateTime, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base


class Match(Base):
    __tablename__ = "matches"

    id: Mapped[str] = mapped_column(
        String(36),
        primary_key=True,
    )

    team_a: Mapped[str] = mapped_column(String(100))
    team_b: Mapped[str] = mapped_column(String(100))

    status: Mapped[str] = mapped_column(
        String(20),
        default="live",
    )

    innings: Mapped[int] = mapped_column(
        Integer,
        default=1,
    )

    batting_team: Mapped[str] = mapped_column(
        String(100)
    )

    bowling_team: Mapped[str] = mapped_column(
        String(100)
    )

    total_runs: Mapped[int] = mapped_column(
        Integer,
        default=0,
    )

    wickets: Mapped[int] = mapped_column(
        Integer,
        default=0,
    )

    legal_balls: Mapped[int] = mapped_column(
        Integer,
        default=0,
    )

    last_seq: Mapped[int] = mapped_column(
        Integer,
        default=0,
    )

    max_overs: Mapped[int] = mapped_column(
        Integer,
        default=20,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
    )
