
import asyncio
import logging
import re

from google.genai.errors import APIError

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


def get_quota_cooldown(error: Exception) -> int:

    error_text = str(error)

    retry_match = re.search(
        r"retryDelay['\"]?\s*:\s*['\"](\d+(?:\.\d+)?)s",
        error_text,
    )

    if retry_match:

        return max(
            60,
            int(float(retry_match.group(1))) + 5,
        )

    return settings.COMMENTARY_QUOTA_COOLDOWN_SECONDS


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

            if len(balls) < settings.COMMENTARY_BATCH_SIZE:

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

        except APIError as error:

            if error.code == 429:

                cooldown = get_quota_cooldown(error)

                logger.warning(
                    "AI quota exceeded. "
                    "Commentary paused for %s seconds.",
                    cooldown,
                )

                await asyncio.sleep(cooldown)

            else:

                logger.warning(
                    "AI provider error %s. "
                    "Retrying in %s seconds.",
                    error.code,
                    retry_delay,
                )

                await asyncio.sleep(retry_delay)

                retry_delay = min(
                    retry_delay * 2,
                    settings.COMMENTARY_MAX_RETRY_SECONDS,
                )

        except Exception:

            logger.exception(
                "Commentary generation failed"
            )

            await asyncio.sleep(retry_delay)

            retry_delay = min(
                retry_delay * 2,
                settings.COMMENTARY_MAX_RETRY_SECONDS,
            )
