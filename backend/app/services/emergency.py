from sqlalchemy.ext.asyncio import AsyncSession
from app.repositories.base import BaseRepository
from app.models.emergency_contact import EmergencyContact
from app.schemas.emergency_contact import EmergencyContactResponse
from typing import List

class EmergencyService:
    """Core logic coordinator for Emergency Contact query operations."""

    @staticmethod
    async def get_emergency_contacts(db: AsyncSession) -> List[EmergencyContactResponse]:
        """Fetch all official helpline and emergency contacts details."""
        repo = BaseRepository(EmergencyContact, db)
        contacts = await repo.get_all()
        return [
            EmergencyContactResponse(
                id=c.id,
                name=c.name,
                designation=c.designation,
                phone_number=c.phone_number,
                location_name=c.location_name,
                category=c.category
            )
            for c in contacts
        ]
