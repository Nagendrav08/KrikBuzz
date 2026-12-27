from sqlalchemy import select, func
from sqlalchemy.orm import Session
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy import update

from app.models.prediction import Prediction

from app.services.prediction_service import (
    settle_predictions,
    get_leaderboard,
)

from app.models.match import Match
from app.models.ball import Ball
from app.simulator.ball_generator import (
    generate_delivery,
    TEAM_PLAYERS,
)
from app.services.scoring_service import (
    format_overs,
    calculate_run_rate,
)


def seed_demo_match(db: Session):
    statement = insert(Match).values(
        id="demo",
        team_a="India",
        team_b="Australia",
        batting_team="India",
        bowling_team="Australia",
        status="live",
        innings=1,
        total_runs=0,
        wickets=0,
        legal_balls=0,
        last_seq=0,
        max_overs=20,
    ).on_conflict_do_nothing(
        index_elements=["id"]
    )

    db.execute(statement)
    db.commit()


def serialize_match(match: Match):
    return {
        "id": match.id,
        "team_a": match.team_a,
        "team_b": match.team_b,
        "status": match.status,
        "innings": match.innings,
        "batting_team": match.batting_team,
        "bowling_team": match.bowling_team,
        "total_runs": match.total_runs,
        "wickets": match.wickets,
        "legal_balls": match.legal_balls,
        "overs": format_overs(match.legal_balls),
        "run_rate": calculate_run_rate(
            match.total_runs,
            match.legal_balls,
        ),
        "last_seq": match.last_seq,
        "max_overs": match.max_overs,
    }


def serialize_ball(ball: Ball):
    return {
        "type": "ball",
        "id": ball.id,
        "match_id": ball.match_id,
        "seq": ball.seq,
        "innings": ball.innings,
        "over": ball.over,
        "ball_number": ball.ball_number,
        "batter": ball.batter,
        "bowler": ball.bowler,
        "runs": ball.runs,
        "extras": ball.extras,
        "extra_type": ball.extra_type,
        "is_wicket": ball.is_wicket,
        "is_legal": ball.is_legal,
        "commentary": ball.commentary,
        "created_at": ball.created_at.isoformat(),
    }


def get_matches(db: Session):
    matches = db.scalars(
        select(Match).order_by(Match.created_at)
    ).all()

    return [
        serialize_match(match)
        for match in matches
    ]


def get_balls(
    db: Session,
    match_id: str,
    since: int = 0,
):
    balls = db.scalars(
        select(Ball)
        .where(
            Ball.match_id == match_id,
            Ball.seq > since,
        )
        .order_by(Ball.seq)
    ).all()

    return [
        serialize_ball(ball)
        for ball in balls
    ]


def simulate_ball(db: Session, match_id: str):
    match = db.scalar(
        select(Match)
        .where(Match.id == match_id)
        .with_for_update()
    )

    if match is None:
        return None

    # Start the next innings after the previous
    # innings reaches its delivery or wicket limit.
    if (
        match.legal_balls >= match.max_overs * 6
        or match.wickets >= 10
    ):
        match.innings += 1

        match.batting_team, match.bowling_team = (
            match.bowling_team,
            match.batting_team,
        )

        match.total_runs = 0
        match.wickets = 0
        match.legal_balls = 0

    delivery = generate_delivery()

    batters = TEAM_PLAYERS[match.batting_team]
    bowlers = TEAM_PLAYERS[match.bowling_team]

    batter = batters[min(match.wickets, 10)]

    bowler = bowlers[
        6 + (match.legal_balls // 6) % 5
    ]

    ball = Ball(
        match_id=match.id,
        seq=match.last_seq + 1,
        innings=match.innings,
        over=match.legal_balls // 6 + 1,
        ball_number=match.legal_balls % 6 + 1,
        batter=batter,
        bowler=bowler,
        **delivery,
    )

    match.total_runs += (
        delivery["runs"] + delivery["extras"]
    )

    if delivery["is_wicket"]:
        match.wickets += 1

    if delivery["is_legal"]:
        match.legal_balls += 1

    match.last_seq += 1

    
    db.add(ball)
    db.flush()
    db.refresh(ball)

    result = serialize_ball(ball)

    result["scoreboard"] = serialize_match(match)

    over_finished = (
        ball.is_legal
        and match.legal_balls % 6 == 0
    )

    innings_finished = (
        match.wickets >= 10
        or match.legal_balls >= match.max_overs * 6
    )

    if over_finished or innings_finished:

        settlement = settle_predictions(
            db,
            match.id,
            ball.innings,
            ball.over,
        )

        result["prediction_result"] = settlement

        if innings_finished:

            # Cancel predictions for overs that
            # will never take place.
            db.execute(
                update(Prediction)
                .where(
                    Prediction.match_id == match.id,
                    Prediction.innings == ball.innings,
                    Prediction.over > ball.over,
                    Prediction.status == "pending",
                )
                .values(status="cancelled")
            )

        db.flush()

        result["leaderboard"] = get_leaderboard(
            db,
            match.id,
        )

    db.commit()

    return result
