from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.dependencies import get_db
from app.services.palkhi import PalkhiService
from app.schemas.palkhi import PalkhiResponse
from typing import List

router = APIRouter(prefix="/palkhi", tags=["Palkhi"])

@router.get("/current", response_model=List[PalkhiResponse])
async def get_current_palkhi_locations(db: AsyncSession = Depends(get_db)):
    """Retrieve the current telemetry coordinate positions for all active Palkhis."""
    return await PalkhiService.get_current_palkhis(db)
