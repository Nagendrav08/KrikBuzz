
import asyncio
import time

from app.services.commentary_service import (
    get_pending_commentary,
)

from app.services.ai_service import (
    generate_commentary_batch,
)


async def main():

    balls = await asyncio.to_thread(
        get_pending_commentary,
        "demo",
        100,
    )

    print("Pending deliveries fetched:", len(balls))

    if len(balls) < 100:

        print("Not enough deliveries for a full test.")
        return

    print("Generating commentary...")
    start = time.perf_counter()

    try:

        commentary_map = await generate_commentary_batch(
            balls
        )

        elapsed = time.perf_counter() - start

        expected_sequences = {
            ball["seq"] for ball in balls
        }

        actual_sequences = set(commentary_map)

        assert actual_sequences == expected_sequences

        print("\nBatch generation: PASS")
        print("Commentaries:", len(commentary_map))
        print(f"Time taken: {elapsed:.2f} seconds")

        print("\nSample commentary:")

        for seq, commentary in list(
            commentary_map.items()
        )[:5]:

            print(f"Seq {seq}: {commentary}")

    except Exception as error:

        print("\nBatch generation: FAIL")
        print("Error:", repr(error))


if __name__ == "__main__":

    asyncio.run(main())
