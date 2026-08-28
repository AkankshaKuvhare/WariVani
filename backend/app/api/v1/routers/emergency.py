from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.dependencies import get_db
from app.services.emergency import EmergencyService
from app.schemas.emergency_contact import EmergencyContactResponse
from typing import List

router = APIRouter(prefix="/emergency", tags=["Emergency"])

@router.get("", response_model=List[EmergencyContactResponse])
async def get_emergency_contacts(db: AsyncSession = Depends(get_db)):
    """Retrieve PMC official helpline and emergency contact numbers directory."""
    return await EmergencyService.get_emergency_contacts(db)
