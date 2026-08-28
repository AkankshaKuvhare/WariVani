from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.dependencies import get_db
from app.services.facility import FacilityService
from app.schemas.facility import FacilityResponse
from typing import List, Optional

router = APIRouter(prefix="/facilities", tags=["Facilities"])

@router.get("", response_model=List[FacilityResponse])
async def get_all_facilities(db: AsyncSession = Depends(get_db)):
    """Retrieve list of all active clinics, toilet booths, helper stalls, and water taps."""
    return await FacilityService.get_facilities(db)

@router.get("/nearby", response_model=List[FacilityResponse])
async def get_nearby_facilities(
    lat: float = Query(..., description="Latitude coordinate point of pilgrim"),
    lng: float = Query(..., description="Longitude coordinate point of pilgrim"),
    radius_km: float = Query(5.0, description="Search radius in kilometers"),
    type: Optional[str] = Query(None, description="Optional facility category filter: MedicalCamp, WaterPoint, Toilet, HelpCenter"),
    db: AsyncSession = Depends(get_db)
):
    """Retrieve nearby facilities located within a specific search radius using PostGIS indexing."""
    return await FacilityService.get_nearby_facilities(
        lat=lat,
        lng=lng,
        radius_km=radius_km,
        db=db,
        facility_type=type
    )
