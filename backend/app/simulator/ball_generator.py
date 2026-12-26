import random


TEAM_PLAYERS = {
    "India": [
        "Rohit Sharma",
        "Shubman Gill",
        "Virat Kohli",
        "Suryakumar Yadav",
        "Hardik Pandya",
        "Rishabh Pant",
        "Ravindra Jadeja",
        "Axar Patel",
        "Kuldeep Yadav",
        "Jasprit Bumrah",
        "Mohammed Siraj",
    ],
    "Australia": [
        "Travis Head",
        "Mitchell Marsh",
        "Steve Smith",
        "Glenn Maxwell",
        "Marcus Stoinis",
        "Josh Inglis",
        "Tim David",
        "Pat Cummins",
        "Mitchell Starc",
        "Adam Zampa",
        "Josh Hazlewood",
    ],
}


def generate_delivery():
    outcomes = [
        "dot",
        "single",
        "double",
        "triple",
        "four",
        "six",
        "wicket",
        "wide",
        "no_ball",
    ]

    weights = [25, 30, 12, 2, 15, 7, 5, 3, 1]

    outcome = random.choices(
        outcomes,
        weights=weights,
        k=1,
    )[0]

    runs_map = {
        "dot": 0,
        "single": 1,
        "double": 2,
        "triple": 3,
        "four": 4,
        "six": 6,
    }

    return {
        "runs": runs_map.get(outcome, 0),
        "extras": 1 if outcome in (
            "wide", "no_ball"
        ) else 0,
        "extra_type": outcome if outcome in (
            "wide", "no_ball"
        ) else None,
        "is_wicket": outcome == "wicket",
        "is_legal": outcome not in (
            "wide", "no_ball"
        ),
    }
