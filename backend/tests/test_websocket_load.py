import asyncio
import json
import time

import httpx
import websockets
import pytest


CLIENT_COUNT = 50
BALL_COUNT = 5

HTTP_URL = "http://127.0.0.1:8000"
WS_URL = "ws://127.0.0.1:8000/ws"


@pytest.mark.asyncio
async def test_websocket_load():

    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.get(
            f"{HTTP_URL}/api/matches"
        )
        response.raise_for_status()

        match = next(
            m for m in response.json()
            if m["id"] == "demo"
        )

        starting_seq = match["last_seq"]

    url = (
        f"{WS_URL}?matchId=demo"
        f"&since={starting_seq}"
    )

    ready = asyncio.Event()
    start = asyncio.Event()

    connected = 0
    results = {}

    async def fan(client_id):
        nonlocal connected

        async with websockets.connect(url) as socket:

            connected += 1

            if connected == CLIENT_COUNT:
                ready.set()

            await start.wait()

            received = []

            while len(received) < BALL_COUNT:

                raw = await asyncio.wait_for(
                    socket.recv(),
                    timeout=20,
                )

                ball = json.loads(raw)

                if ball.get("type") != "ball":
                    continue

                received.append({
                    "seq": ball["seq"],
                    "received_at": time.perf_counter(),
                })

            results[client_id] = received

    tasks = [
        asyncio.create_task(fan(i))
        for i in range(CLIENT_COUNT)
    ]

    try:
        await asyncio.wait_for(
            ready.wait(),
            timeout=30,
        )

        print(f"\nConnected fans: {connected}")

        start.set()

        await asyncio.gather(*tasks)

    finally:
        for task in tasks:
            if not task.done():
                task.cancel()

        await asyncio.gather(
            *tasks,
            return_exceptions=True,
        )

    assert len(results) == CLIENT_COUNT

    for index in range(BALL_COUNT):

        expected_seq = starting_seq + index + 1

        deliveries = [
            results[fan_id][index]
            for fan_id in range(CLIENT_COUNT)
        ]

        assert all(
            ball["seq"] == expected_seq
            for ball in deliveries
        )

        timestamps = [
            ball["received_at"]
            for ball in deliveries
        ]

        spread = max(timestamps) - min(timestamps)

        print(
            f"Seq {expected_seq}: "
            f"{CLIENT_COUNT}/{CLIENT_COUNT} fans | "
            f"Spread: {spread * 1000:.2f} ms"
        )

        assert spread < 1.0

    print("\nPASS: All fans received every delivery")
