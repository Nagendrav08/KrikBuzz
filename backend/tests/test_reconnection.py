import asyncio
import json

import httpx
import websockets
import pytest


HTTP_URL = "http://127.0.0.1:8000"
WS_URL = "ws://127.0.0.1:8000/ws"


async def get_latest_seq():
    async with httpx.AsyncClient() as client:
        response = await client.get(
            f"{HTTP_URL}/api/matches"
        )
        response.raise_for_status()

        match = next(
            m for m in response.json()
            if m["id"] == "demo"
        )

        return match["last_seq"]


async def receive_ball(socket):
    while True:
        message = await asyncio.wait_for(
            socket.recv(),
            timeout=15,
        )

        ball = json.loads(message)

        if ball.get("type") == "ball":
            return ball


@pytest.mark.asyncio
async def test_reconnection():
    last_seq = await get_latest_seq()

    url = (
        f"{WS_URL}?matchId=demo"
        f"&since={last_seq}"
    )

    async with websockets.connect(url) as socket:
        for _ in range(3):
            ball = await receive_ball(socket)

            assert ball["seq"] == last_seq + 1

            last_seq = ball["seq"]

            print("Received:", last_seq)

    print("\nFan disconnected at:", last_seq)

    await asyncio.sleep(12)

    latest_seq = await get_latest_seq()

    missed_count = latest_seq - last_seq

    assert missed_count > 0

    print("Missed deliveries:", missed_count)
    print("Reconnecting...")

    reconnect_url = (
        f"{WS_URL}?matchId=demo"
        f"&since={last_seq}"
    )

    async with websockets.connect(
        reconnect_url
    ) as socket:

        for expected_seq in range(
            last_seq + 1,
            latest_seq + 1,
        ):
            ball = await receive_ball(socket)

            assert ball["seq"] == expected_seq

            print("Recovered:", ball["seq"])

        live_ball = await receive_ball(socket)

        assert live_ball["seq"] == latest_seq + 1

        print("Continued feed:", live_ball["seq"])

    print("\nPASS: Reconnection and replay")
