from typing import AsyncGenerator
from sqlalchemy.ext.asyncio import AsyncSession
from .database import SessionLocal

async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """Dependency injector yielding database async session contexts."""
    async with SessionLocal() as session:
        yield session
