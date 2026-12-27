import asyncio
import logging

from app.core.config import settings
from app.database.connection import SessionLocal
from app.services.match_service import simulate_ball
from app.realtime.websocket_manager import manager


logger = logging.getLogger(__name__)


def generate_next_ball():
    with SessionLocal() as db:
        return simulate_ball(db, "demo")


async def run_simulator():
    logger.info("KrikBuzz simulator started")

    interval = max(
        0.1,
        settings.SIMULATOR_INTERVAL_SECONDS,
    )

    loop = asyncio.get_running_loop()

    while True:
        started_at = loop.time()

        try:
            ball = await asyncio.to_thread(
                generate_next_ball
            )

            if ball is not None:
                await manager.broadcast(
                    "demo",
                    ball,
                )

        except asyncio.CancelledError:
            raise

        except Exception:
            logger.exception(
                "Ball simulation failed"
            )

        elapsed = loop.time() - started_at

        await asyncio.sleep(
            max(0, interval - elapsed)
        )
