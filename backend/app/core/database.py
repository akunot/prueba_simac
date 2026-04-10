"""
Database configuration and session management.

Provides async SQLAlchemy engine and session factory.
"""
from typing import AsyncGenerator

from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import DeclarativeBase

from app.core.config import get_settings


class Base(DeclarativeBase):
    """Base class for all SQLAlchemy ORM models."""

    pass


def get_engine_settings() -> dict:
    """
    Return engine configuration dict based on settings.

    Configures connection pool, echo, and other engine options.
    """
    settings = get_settings()

    return {
        "url": settings.database_url,
        "echo": settings.debug,
        "pool_size": 5,
        "max_overflow": 10,
        "pool_pre_ping": True,
    }


# Create async engine
engine = create_async_engine(**get_engine_settings())

# Create async session factory
async_session_factory = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
)


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """
    FastAPI dependency that yields an async database session.

    Usage:
        @router.get("/items")
        async def get_items(db: AsyncSession = Depends(get_db)):
            ...
    """
    async with async_session_factory() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()
