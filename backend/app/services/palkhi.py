from sqlalchemy.ext.asyncio import AsyncSession
from app.repositories.palkhi import PalkhiRepository
from app.schemas.palkhi import PalkhiResponse
from typing import List


class PalkhiService:
    """Core logic coordinator for Palkhi tracking operations."""

    @staticmethod
    async def get_current_palkhis(db: AsyncSession) -> List[PalkhiResponse]:
        """Fetch all Palkhi records and map to response schema format."""
        repo = PalkhiRepository(db)
        palkhis = await repo.get_all_with_coords()

        return [
            PalkhiResponse(
                id=p.id,
                name=p.name,
                saint=p.saint,
                current_checkpoint=p.current_checkpoint,
                next_checkpoint=p.next_checkpoint,
                speed=p.speed,
                lat=p.latitude,
                lng=p.longitude,
                last_updated=p.last_updated,
            )
            for p in palkhis
        ]
