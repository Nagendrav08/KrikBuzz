import asyncio
import logging

from app.core.config import settings

from app.services.ai_service import (
    generate_commentary_batch,
)

from app.services.commentary_service import (
    get_pending_commentary,
    save_commentary_batch,
)

from app.realtime.websocket_manager import manager


logger = logging.getLogger(__name__)


async def run_commentary_worker():

    logger.info(
        "AI commentary worker started"
    )

    retry_delay = 5

    while True:

        try:

            balls = await asyncio.to_thread(
                get_pending_commentary,
                "demo",
                settings.COMMENTARY_BATCH_SIZE,
            )

            if not balls:

                await asyncio.sleep(
                    settings.COMMENTARY_POLL_SECONDS
                )

                continue

            commentary_map = (
                await generate_commentary_batch(
                    balls
                )
            )

            events = await asyncio.to_thread(
                save_commentary_batch,
                "demo",
                commentary_map,
            )

            for event in events:

                await manager.broadcast(
                    "demo",
                    event,
                )

            logger.info(
                "Generated commentary for %s deliveries",
                len(events),
            )

            retry_delay = 5

            await asyncio.sleep(
                settings.COMMENTARY_POLL_SECONDS
            )

        except asyncio.CancelledError:

            logger.info(
                "AI commentary worker stopped"
            )

            raise

        except Exception:

            logger.exception(
                "Commentary generation failed"
            )

            await asyncio.sleep(retry_delay)

            retry_delay = min(
                retry_delay * 2,
                120,
            )
