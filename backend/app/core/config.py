"""
SIMAC Application Configuration.

Loads settings from environment variables using Pydantic BaseSettings.
"""
from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application configuration loaded from environment variables."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
    )

    # Database configuration
    database_url: str = Field(
        default="postgresql+asyncpg://simac_user:simac_secret@db:5432/smac_db",
        description="Async database connection string",
    )
    postgres_host: str = Field(default="db", description="PostgreSQL host")
    postgres_port: int = Field(default=5432, description="PostgreSQL port")
    postgres_user: str = Field(default="simac_user", description="PostgreSQL username")
    postgres_password: str = Field(default="simac_secret", description="PostgreSQL password")
    postgres_db: str = Field(default="simac_db", description="PostgreSQL database name")

    # API configuration
    allowed_origins: list[str] = Field(
        default=["http://localhost", "http://localhost:80"],
        description="CORS allowed origins",
    )
    api_prefix: str = Field(default="/api/v1", description="API prefix for routes")
    debug: bool = Field(default=False, description="Debug mode flag")


@lru_cache
def get_settings() -> Settings:
    """
    Return a cached Settings singleton.

    Use this with FastAPI Depends() for dependency injection.
    """
    return Settings()
