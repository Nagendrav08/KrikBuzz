import asyncio

from uuid import uuid4

import pytest

from fastapi import HTTPException

from app.realtime.rate_limiter import (
    check_chat_rate_limit,
)

from app.realtime.redis_client import redis_client


@pytest.mark.asyncio
async def test_chat_rate_limit():

    user_id = f"test-{uuid4()}"

    key = f"krikbuzz:chat:rate:{user_id}"

    try:

        for index in range(5):

            await check_chat_rate_limit(
                user_id
            )

            print(
                f"Message {index + 1}: Allowed"
            )

        with pytest.raises(
            HTTPException
        ) as error:

            await check_chat_rate_limit(
                user_id
            )

        assert error.value.status_code == 429

        print("Message 6: Blocked (429)")

        print("Waiting for window to expire...")

        await asyncio.sleep(10.1)

        await check_chat_rate_limit(
            user_id
        )

        print("New message: Allowed")

        print("PASS: Chat rate limiting")

    finally:

        await redis_client.delete(key)

        await redis_client.aclose()
