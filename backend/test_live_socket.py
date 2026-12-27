import asyncio
import json

import httpx
import websockets


async def main():
    async with httpx.AsyncClient() as client:
        response = await client.get(
            "http://127.0.0.1:8000/api/matches"
        )

        response.raise_for_status()

        match = next(
            m for m in response.json()
            if m["id"] == "demo"
        )

        last_seq = match["last_seq"]

    url = (
        "ws://127.0.0.1:8000/ws"
        f"?matchId=demo&since={last_seq}"
    )

    print("Connecting to KrikBuzz...")
    print("Starting sequence:", last_seq)

    
    async with websockets.connect(url) as socket:
        print("WebSocket connected successfully!")

        while True:
            message = await socket.recv()
            ball = json.loads(message)

            if ball.get("type") == "commentary":
                print(
                    f"AI | Seq: {ball['seq']} | "
                    f"{ball['commentary']}"
                )
                continue

            if ball.get("type") == "chat":
                print(
                    f"CHAT | {ball['name']}: {ball['text']}"
                )
                continue

            if ball.get("type") == "ball":
                print(
                    f"Seq: {ball['seq']} | "
                    f"Innings: {ball['innings']} | "
                    f"Over: {ball['over']}."
                    f"{ball['ball_number']} | "
                    f"Batter: {ball['batter']} | "
                    f"Runs: {ball['runs']} | "
                    f"Extras: {ball['extras']} | "
                    f"Wicket: {ball['is_wicket']}"
                )


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print("\nWebSocket test stopped successfully.")
