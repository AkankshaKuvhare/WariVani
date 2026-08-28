from typing import Optional, List
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.repositories.base import BaseRepository
from app.models.missing_person import MissingPerson

class MissingPersonRepository(BaseRepository[MissingPerson]):
    """MissingPerson database operations handler including custom ticket queries."""
    
    def __init__(self, db: AsyncSession):
        super().__init__(MissingPerson, db)

    async def get_by_ticket_id(self, ticket_id: str) -> Optional[MissingPerson]:
        """Query registry file records matching a specific ticket ID (e.g. WR-XXXXX)."""
        result = await self.db.execute(
            select(MissingPerson).filter(MissingPerson.ticket_id == ticket_id)
        )
        return result.scalars().first()

    async def get_by_status(self, status: str) -> List[MissingPerson]:
        """Fetch all missing person reports matching a specific status (e.g. Missing, Found)."""
        result = await self.db.execute(
            select(MissingPerson).filter(MissingPerson.status == status).order_by(MissingPerson.created_at.desc())
        )
        return result.scalars().all()
