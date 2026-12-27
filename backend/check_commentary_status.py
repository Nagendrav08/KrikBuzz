
from sqlalchemy import select, func

from app.database.connection import SessionLocal
from app.models.ball import Ball


with SessionLocal() as db:

    total = db.scalar(
        select(func.count(Ball.id))
        .where(Ball.match_id == "demo")
    )

    completed = db.scalar(
        select(func.count(Ball.id))
        .where(
            Ball.match_id == "demo",
            Ball.commentary.is_not(None),
        )
    )

    pending = total - completed

    print("Commentary Status")
    print("-" * 40)

    print("Total deliveries:", total)
    print("Completed commentary:", completed)
    print("Pending commentary:", pending)

    if total:

        percentage = completed / total * 100

        print(
            f"Completion percentage: {percentage:.2f}%"
        )
