from typing import List
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.repositories.base import BaseRepository
from app.models.palkhi import Palkhi


class PalkhiRepository(BaseRepository[Palkhi]):
    """Palkhi entity database query operations handler (plain lat/lng, no PostGIS required)."""

    def __init__(self, db: AsyncSession):
        super().__init__(Palkhi, db)

    async def get_all_with_coords(self) -> List[Palkhi]:
        """Retrieve all Palkhi instances (latitude/longitude are plain Float columns)."""
        result = await self.db.execute(select(Palkhi))
        return result.scalars().all()
