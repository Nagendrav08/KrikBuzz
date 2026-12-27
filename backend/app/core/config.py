
from functools import lru_cache
from pathlib import Path

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


BASE_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):

    APP_NAME: str = "KrikBuzz Live"
    APP_ENV: str = "development"
    DEBUG: bool = False

    DATABASE_URL: str
    REDIS_URL: str

    GEMINI_API_KEY: str
    GEMINI_MODEL: str = "gemini-3.1-flash-lite"

    JWT_SECRET_KEY: str
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440

    FRONTEND_URL: str = "http://localhost:5173"

    SIMULATOR_ENABLED: bool = True
    SIMULATOR_INTERVAL_SECONDS: float = 3.0

    COMMENTARY_ENABLED: bool = True

    COMMENTARY_BATCH_SIZE: int = Field(
        default=100,
        ge=1,
        le=100,
    )

    COMMENTARY_POLL_SECONDS: float = Field(
        default=5.0,
        gt=0,
    )

    COMMENTARY_QUOTA_COOLDOWN_SECONDS: int = Field(
        default=3600,
        ge=60,
    )

    COMMENTARY_MAX_RETRY_SECONDS: int = Field(
        default=300,
        ge=5,
    )

    model_config = SettingsConfigDict(
        env_file=BASE_DIR / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


@lru_cache
def get_settings():
    return Settings()


settings = get_settings()
