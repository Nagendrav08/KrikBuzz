
import re


QUESTION_INTENTS = {

    "what is the current score": "current_score",
    "what is the score": "current_score",
    "current score": "current_score",
    "score": "current_score",

    "who is the top scorer": "top_scorer",
    "who is the highest scorer": "top_scorer",
    "top scorer": "top_scorer",

    "who is the top bowler": "top_bowler",
    "top bowler": "top_bowler",
    "who has taken the most wickets": "top_bowler",

    "what is the current run rate": "run_rate",
    "what is the run rate": "run_rate",
    "run rate": "run_rate",

    "how many wickets have fallen": "wickets",
    "how many wickets": "wickets",
    "wickets": "wickets",

    "how many sixes have been hit": "sixes",
    "how many sixes": "sixes",
    "sixes": "sixes",

    "how many fours have been hit": "fours",
    "how many fours": "fours",
    "fours": "fours",

    "who is batting": "batting_team",
    "which team is batting": "batting_team",

    "who is bowling": "bowling_team",
    "which team is bowling": "bowling_team",

    "what happened on the last ball": "last_ball",
    "what happened in the last delivery": "last_ball",
    "last ball": "last_ball",

    "how many extras": "extras",
    "how many extras have been conceded": "extras",
    "extras": "extras",

    "how many overs are left": "overs",
    "how many overs have been completed": "overs",
    "overs": "overs",

    "who is playing": "match_status",
    "which teams are playing": "match_status",
    "what is the ongoing match": "match_status",
    "match status": "match_status",

    "give me a match overview": "match_overview",
    "give me a match update": "match_overview",
    "match overview": "match_overview",
    "match update": "match_overview",
}


def normalize_question(question: str) -> str:

    question = question.lower().strip()

    question = re.sub(
        r"\s+",
        " ",
        question,
    )

    return question.rstrip("?.!").strip()


def classify_local_question(
    question: str,
) -> list[str] | None:

    normalized = normalize_question(question)

    intent = QUESTION_INTENTS.get(normalized)

    if intent is not None:

        return [intent]

    return None
