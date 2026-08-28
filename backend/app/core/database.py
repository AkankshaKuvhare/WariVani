from sqlalchemy import text
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from sqlalchemy.orm import DeclarativeBase
from .config import settings
from .logging import logger

# Create SQLAlchemy Async Engine configured for PostgreSQL
engine = create_async_engine(
    settings.DATABASE_URL,
    echo=False,
    future=True,
    pool_size=10,
    max_overflow=20
)

# Async Session factory yielding AsyncSession connections
SessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False
)

class Base(DeclarativeBase):
    """Base class for all SQLAlchemy ORM models."""
    pass

async def check_db_connection() -> bool:
    """Helper method to ping the PostgreSQL database to verify connection health."""
    try:
        async with SessionLocal() as session:
            await session.execute(text("SELECT 1"))
        logger.info("Successfully established connection to PostgreSQL.")
        return True
    except Exception as e:
        logger.error(f"PostgreSQL connection verification failed: {e}")
        return False
