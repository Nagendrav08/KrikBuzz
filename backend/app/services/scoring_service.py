def format_overs(legal_balls: int) -> str:
    overs = legal_balls // 6
    balls = legal_balls % 6

    return f"{overs}.{balls}"


def calculate_run_rate(
    total_runs: int,
    legal_balls: int,
) -> float:
    if legal_balls == 0:
        return 0.0

    return round(
        (total_runs * 6) / legal_balls,
        2,
    )


def get_prediction_bucket(runs: int) -> str:
    if runs <= 5:
        return "0-5"

    if runs <= 10:
        return "6-10"

    return "11+"
