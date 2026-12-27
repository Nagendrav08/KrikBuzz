from sqlalchemy import select, update

from app.database.connection import SessionLocal
from app.models.ball import Ball
from app.services.match_service import serialize_ball


def get_pending_commentary(
    match_id: str,
    limit: int = 10,
):

    with SessionLocal() as db:

        statement = (
            select(Ball)
            .where(
                Ball.match_id == match_id,
                Ball.commentary.is_(None),
            )
            .order_by(Ball.seq.asc())
            .limit(limit)
        )

        balls = db.scalars(statement).all()

        return [
            serialize_ball(ball)
            for ball in balls
        ]


def save_commentary_batch(
    match_id: str,
    commentary_map: dict,
):

    events = []

    with SessionLocal() as db:

        for seq, commentary in commentary_map.items():

            statement = (
                update(Ball)
                .where(
                    Ball.match_id == match_id,
                    Ball.seq == seq,
                    Ball.commentary.is_(None),
                )
                .values(
                    commentary=commentary
                )
            )

            result = db.execute(statement)

            if result.rowcount == 1:

                events.append({
                    "type": "commentary",
                    "match_id": match_id,
                    "seq": seq,
                    "commentary": commentary,
                })

        db.commit()

    return events
