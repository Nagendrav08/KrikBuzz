from datetime import datetime, timezone

from fastapi import HTTPException

from sqlalchemy import select, func
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models.match import Match
from app.models.ball import Ball
from app.models.user import User
from app.models.prediction import Prediction

from app.schemas.prediction import PredictionRequest

from app.services.scoring_service import (
    get_prediction_bucket,
)


BUCKETS = ["0-5", "6-10", "11+"]


def calculate_points(
    predicted_bucket: str,
    actual_bucket: str,
) -> int:

    difference = abs(
        BUCKETS.index(predicted_bucket)
        - BUCKETS.index(actual_bucket)
    )

    if difference == 0:
        return 10

    if difference == 1:
        return 3

    return 0


def serialize_prediction(prediction: Prediction):

    return {
        "id": prediction.id,
        "match_id": prediction.match_id,
        "user_id": prediction.user_id,
        "innings": prediction.innings,
        "over": prediction.over,
        "bucket": prediction.bucket,
        "actual_runs": prediction.actual_runs,
        "actual_bucket": prediction.actual_bucket,
        "points": prediction.points,
        "status": prediction.status,
    }


def submit_prediction(
    db: Session,
    match_id: str,
    user: User,
    data: PredictionRequest,
):

    # Lock the match to prevent a race condition
    # between prediction and ball generation.
    match = db.scalar(
        select(Match)
        .where(Match.id == match_id)
        .with_for_update()
    )

    if match is None:
        raise HTTPException(
            status_code=404,
            detail="Match not found",
        )

    if match.status != "live":
        raise HTTPException(
            status_code=409,
            detail="Match is not live",
        )

    innings_finished = (
        match.legal_balls >= match.max_overs * 6
        or match.wickets >= 10
    )

    if innings_finished:

        target_innings = match.innings + 1
        target_over = 1

    else:

        target_innings = match.innings

        current_over = match.legal_balls // 6 + 1

        # Check whether the current over has
        # already received any delivery.
        over_started = db.scalar(
            select(Ball.id)
            .where(
                Ball.match_id == match_id,
                Ball.innings == match.innings,
                Ball.over == current_over,
            )
            .limit(1)
        )

        target_over = (
            current_over + 1
            if over_started is not None
            else current_over
        )

        if target_over > match.max_overs:
            target_innings += 1
            target_over = 1

    # Accept predictions only for the next
    # over that has not started.
    if (
        data.innings != target_innings
        or data.over != target_over
    ):
        raise HTTPException(
            status_code=409,
            detail=(
                "Predictions are open for "
                f"innings {target_innings}, "
                f"over {target_over}"
            ),
        )

    existing = db.scalar(
        select(Prediction).where(
            Prediction.user_id == user.id,
            Prediction.match_id == match_id,
            Prediction.innings == data.innings,
            Prediction.over == data.over,
        )
    )

    if existing is not None:
        raise HTTPException(
            status_code=409,
            detail="You already predicted this over",
        )

    prediction = Prediction(
        user_id=user.id,
        match_id=match_id,
        innings=data.innings,
        over=data.over,
        bucket=data.bucket,
        status="pending",
    )

    db.add(prediction)

    try:
        db.commit()
        db.refresh(prediction)

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="You already predicted this over",
        )

    return serialize_prediction(prediction)


def settle_predictions(
    db: Session,
    match_id: str,
    innings: int,
    over: int,
):

    actual_runs = db.scalar(
        select(
            func.coalesce(
                func.sum(Ball.runs + Ball.extras),
                0,
            )
        ).where(
            Ball.match_id == match_id,
            Ball.innings == innings,
            Ball.over == over,
        )
    )

    actual_runs = int(actual_runs)

    actual_bucket = get_prediction_bucket(
        actual_runs
    )

    predictions = db.scalars(
        select(Prediction).where(
            Prediction.match_id == match_id,
            Prediction.innings == innings,
            Prediction.over == over,
            Prediction.status == "pending",
        )
    ).all()

    for prediction in predictions:

        prediction.actual_runs = actual_runs

        prediction.actual_bucket = actual_bucket

        prediction.points = calculate_points(
            prediction.bucket,
            actual_bucket,
        )

        prediction.status = "settled"

        prediction.settled_at = datetime.now(
            timezone.utc
        )

    return {
        "innings": innings,
        "over": over,
        "actual_runs": actual_runs,
        "actual_bucket": actual_bucket,
        "settled_count": len(predictions),
    }


def get_leaderboard(
    db: Session,
    match_id: str,
):

    total_points = func.sum(
        Prediction.points
    ).label("total_points")

    total_predictions = func.count(
        Prediction.id
    ).label("total_predictions")

    statement = (
        select(
            User.id,
            User.name,
            total_points,
            total_predictions,
        )
        .join(
            Prediction,
            Prediction.user_id == User.id,
        )
        .where(
            Prediction.match_id == match_id,
            Prediction.status == "settled",
        )
        .group_by(
            User.id,
            User.name,
        )
        .order_by(
            total_points.desc(),
            User.id.asc(),
        )
        .limit(100)
    )

    rows = db.execute(statement).all()

    return [
        {
            "rank": index + 1,
            "user_id": row.id,
            "name": row.name,
            "points": int(row.total_points),
            "total_predictions": row.total_predictions,
        }
        for index, row in enumerate(rows)
    ]
