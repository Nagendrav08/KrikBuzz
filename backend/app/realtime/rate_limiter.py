from uuid import uuid4

from fastapi import HTTPException
from redis.exceptions import RedisError

from app.realtime.redis_client import redis_client


RATE_LIMIT_SCRIPT = """
local key = KEYS[1]
local limit = tonumber(ARGV[1])
local window = tonumber(ARGV[2])
local member = ARGV[3]

local current_time = redis.call('TIME')

local now = tonumber(current_time[1]) * 1000
    + math.floor(tonumber(current_time[2]) / 1000)

redis.call(
    'ZREMRANGEBYSCORE',
    key,
    '-inf',
    now - window
)

local count = redis.call('ZCARD', key)

if count >= limit then
    return 0
end

redis.call('ZADD', key, now, member)

redis.call('PEXPIRE', key, window)

return 1
"""


async def check_chat_rate_limit(user_id: str):

    key = f"krikbuzz:chat:rate:{user_id}"

    try:

        allowed = await redis_client.eval(
            RATE_LIMIT_SCRIPT,
            1,
            key,
            5,
            10000,
            str(uuid4()),
        )

    except RedisError as exc:

        raise HTTPException(
            status_code=503,
            detail="Chat rate limiter unavailable",
        ) from exc

    if not allowed:

        raise HTTPException(
            status_code=429,
            detail="Maximum 5 messages per 10 seconds",
        )
