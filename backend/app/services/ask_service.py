
from fastapi import HTTPException

from sqlalchemy import select, func

from app.database.connection import SessionLocal

from app.models.match import Match
from app.models.ball import Ball

from app.services.scoring_service import (
    format_overs,
    calculate_run_rate,
)


UNSUPPORTED_ANSWER = (
    "I cannot answer that question using "
    "the available match data. "
    "Ask me about the current score, "
    "run rate, top scorer, top bowler, "
    "wickets, fours, sixes, extras, "
    "overs, teams or last delivery."
)


def answer_single_intent(
    db,
    match,
    intent: str,
):

    innings = match.innings

    filters = (
        Ball.match_id == match.id,
        Ball.innings == innings,
        Ball.seq <= match.last_seq,
    )

    prefix = f"In innings {innings}, "

    if intent == "current_score":

        overs = format_overs(
            match.legal_balls
        )

        return (
            f"{match.batting_team} are "
            f"{match.total_runs}/{match.wickets} "
            f"after {overs} overs "
            f"in innings {innings}."
        )

    if intent == "run_rate":

        rate = calculate_run_rate(
            match.total_runs,
            match.legal_balls,
        )

        return (
            f"{prefix}{match.batting_team}'s "
            f"run rate is {rate:.2f} "
            "runs per over."
        )

    if intent == "batting_team":

        return (
            f"{match.batting_team} are "
            f"currently batting in innings {innings}."
        )

    if intent == "bowling_team":

        return (
            f"{match.bowling_team} are "
            f"currently bowling in innings {innings}."
        )

    if intent == "match_status":

        return (
            f"The simulated match is between "
            f"{match.team_a} and {match.team_b}. "
            f"Match status: {match.status}. "
            f"{match.batting_team} are batting "
            f"against {match.bowling_team} "
            f"in innings {innings}."
        )

    if intent == "match_overview":

        overs = format_overs(
            match.legal_balls
        )

        rate = calculate_run_rate(
            match.total_runs,
            match.legal_balls,
        )

        return (
            f"{match.team_a} vs {match.team_b} "
            f"- Simulated match.\n\n"
            f"Status: {match.status}\n"
            f"Innings: {innings}\n"
            f"Batting: {match.batting_team}\n"
            f"Bowling: {match.bowling_team}\n"
            f"Score: {match.total_runs}/{match.wickets}\n"
            f"Overs: {overs}/{match.max_overs}\n"
            f"Run rate: {rate:.2f}"
        )

    if intent == "overs":

        completed = format_overs(
            match.legal_balls
        )

        remaining_balls = max(
            0,
            match.max_overs * 6
            - match.legal_balls,
        )

        if match.wickets >= 10:
            remaining_balls = 0

        remaining = format_overs(
            remaining_balls
        )

        return (
            f"{prefix}{completed} overs "
            f"have been completed out of "
            f"{match.max_overs}. "
            f"Maximum remaining: {remaining} overs "
            f"({remaining_balls} legal balls)."
        )

    if intent == "wickets":

        return (
            f"{prefix}{match.wickets} "
            "wickets have fallen."
        )

    if intent == "top_scorer":

        total_runs = func.sum(
            Ball.runs
        ).label("total_runs")

        statement = (
            select(
                Ball.batter,
                total_runs,
            )
            .where(*filters)
            .group_by(Ball.batter)
            .order_by(
                total_runs.desc(),
                Ball.batter.asc(),
            )
        )

        rows = db.execute(statement).all()

        if not rows:
            return "No batting data is available yet."

        highest = rows[0].total_runs

        names = ", ".join(
            row.batter
            for row in rows
            if row.total_runs == highest
        )

        return (
            f"{prefix}the highest batting "
            f"score is {highest} runs, "
            f"recorded by {names}."
        )

    if intent == "top_bowler":

        total_wickets = func.count(
            Ball.id
        ).label("total_wickets")

        statement = (
            select(
                Ball.bowler,
                total_wickets,
            )
            .where(
                *filters,
                Ball.is_wicket.is_(True),
            )
            .group_by(Ball.bowler)
            .order_by(
                total_wickets.desc(),
                Ball.bowler.asc(),
            )
        )

        rows = db.execute(statement).all()

        if not rows:
            return (
                "No wickets have fallen "
                "in the current innings."
            )

        highest = rows[0].total_wickets

        names = ", ".join(
            row.bowler
            for row in rows
            if row.total_wickets == highest
        )

        return (
            f"{prefix}the highest wicket "
            f"count is {highest}, "
            f"recorded by {names}."
        )

    if intent in ("fours", "sixes"):

        runs = 4 if intent == "fours" else 6

        count = db.scalar(
            select(func.count(Ball.id))
            .where(
                *filters,
                Ball.runs == runs,
            )
        )

        return (
            f"{prefix}{count} "
            f"{intent} have been scored."
        )

    if intent == "extras":

        total = db.scalar(
            select(
                func.coalesce(
                    func.sum(Ball.extras),
                    0,
                )
            ).where(*filters)
        )

        return (
            f"{prefix}{total} extra runs "
            "have been conceded."
        )

    if intent == "last_ball":

        ball = db.scalar(
            select(Ball)
            .where(*filters)
            .order_by(Ball.seq.desc())
            .limit(1)
        )

        if ball is None:
            return "No deliveries are available yet."

        wicket = (
            "A wicket fell."
            if ball.is_wicket
            else "No wicket fell."
        )

        return (
            f"On delivery {ball.over}."
            f"{ball.ball_number} "
            f"(sequence {ball.seq}), "
            f"{ball.bowler} bowled to "
            f"{ball.batter}. "
            f"Batter runs: {ball.runs}. "
            f"Extras: {ball.extras}. "
            f"{wicket}"
        )

    return UNSUPPORTED_ANSWER


def answer_match_question(
    match_id: str,
    intent: str | list[str],
):

    with SessionLocal() as db:

        match = db.get(Match, match_id)

        if match is None:
            raise HTTPException(
                status_code=404,
                detail="Match not found",
            )

        if isinstance(intent, str):
            intents = [intent]
        else:
            intents = intent

        if not intents or "unsupported" in intents:
            return UNSUPPORTED_ANSWER

        intents = list(dict.fromkeys(intents))

        answers = []

        for selected_intent in intents:

            answer = answer_single_intent(
                db,
                match,
                selected_intent,
            )

            if answer == UNSUPPORTED_ANSWER:
                return UNSUPPORTED_ANSWER

            answers.append(answer)

        return "\n\n".join(answers)
