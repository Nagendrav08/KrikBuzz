import asyncio

from fastapi import (
    APIRouter,
    WebSocket,
    WebSocketDisconnect,
    Query,
)

from app.database.connection import SessionLocal
from app.models.match import Match
from app.services.match_service import get_balls
from app.realtime.websocket_manager import manager


router = APIRouter()


def load_missed_balls(match_id: str, since: int):
    with SessionLocal() as db:
        match = db.get(Match, match_id)

        if match is None:
            return None

        return get_balls(db, match_id, since)


async def watch_disconnect(websocket: WebSocket):
    while True:
        await websocket.receive_text()


async def send_deliveries(
    websocket: WebSocket,
    match_id: str,
    since: int,
    queue,
):
    last_seq = since

    missed_balls = await asyncio.to_thread(
        load_missed_balls,
        match_id,
        last_seq,
    )

    if missed_balls is None:
        await websocket.close(code=1008)
        return

    for ball in missed_balls:
        await websocket.send_json(ball)
        last_seq = ball["seq"]

    while True:
        message = await queue.get()

        if message is None:
            await websocket.close(code=1013)
            return

        if message.get("type") != "ball":
            await websocket.send_json(message)
            continue

        seq = message["seq"]

        if seq <= last_seq:
            continue

        # Recover any missing deliveries from
        # PostgreSQL before sending newer ones.
        if seq > last_seq + 1:
            missing = await asyncio.to_thread(
                load_missed_balls,
                match_id,
                last_seq,
            )

            for ball in missing:
                if ball["seq"] >= seq:
                    break

                await websocket.send_json(ball)
                last_seq = ball["seq"]

        if seq != last_seq + 1:
            await websocket.close(code=1013)
            return

        await websocket.send_json(message)
        last_seq = seq


@router.websocket("/ws")
async def match_websocket(
    websocket: WebSocket,
    matchId: str = Query(...),
    since: int = Query(default=0, ge=0),
):
    await websocket.accept()

    # Register before replaying missed balls.
    queue = manager.connect(matchId)

    sender = asyncio.create_task(
        send_deliveries(
            websocket,
            matchId,
            since,
            queue,
        )
    )

    receiver = asyncio.create_task(
        watch_disconnect(websocket)
    )

    try:
        await asyncio.wait(
            [sender, receiver],
            return_when=asyncio.FIRST_COMPLETED,
        )

    except WebSocketDisconnect:
        pass

    finally:
        manager.disconnect(matchId, queue)

        sender.cancel()
        receiver.cancel()

        await asyncio.gather(
            sender,
            receiver,
            return_exceptions=True,
        )
