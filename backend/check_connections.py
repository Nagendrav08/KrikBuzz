import asyncio

from sqlalchemy import text

from app.core.config import settings
from app.database.connection import engine
from app.realtime.redis_client import redis_client
from app.services.ai_service import ai_client


def check_database():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        print("[PASS] PostgreSQL connected")

    except Exception as error:
        print("[FAIL] PostgreSQL:", type(error).__name__)
        print("Error details:", getattr(error, "orig", error))


async def check_redis():
    try:
        await redis_client.ping()

        print("[PASS] Redis connected")

    except Exception as error:
        print("[FAIL] Redis:", type(error).__name__)

    finally:
        await redis_client.aclose()


def check_gemini():
    try:
        response = ai_client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents="Reply with only OK",
        )

        print("[PASS] Gemini connected")
        print("Gemini response:", response.text)

    except Exception as error:
        print("[FAIL] Gemini:", type(error).__name__)
        print("Error code:", getattr(error, "code", "Unknown"))
        print("Error status:", getattr(error, "status", "Unknown"))
        print("Error message:", getattr(error, "message", "Unknown"))


if __name__ == "__main__":
    print("\nKrikBuzz Connection Tests")
    print("-------------------------")

    check_database()
    asyncio.run(check_redis())
    check_gemini()

    engine.dispose()

    print("-------------------------")
    print("Connection tests completed")
