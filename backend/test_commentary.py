import asyncio

from app.services.ai_service import (
    generate_ball_commentary,
)


async def main():

    ball = {
        "innings": 14,
        "over": 4,
        "ball_number": 4,
        "batter": "Glenn Maxwell",
        "bowler": "Jasprit Bumrah",
        "runs": 6,
        "extras": 0,
        "extra_type": None,
        "is_wicket": False,
        "is_legal": True,
    }

    commentary = await generate_ball_commentary(
        ball
    )

    print("AI Commentary:")
    print(commentary)


if __name__ == "__main__":
    asyncio.run(main())
