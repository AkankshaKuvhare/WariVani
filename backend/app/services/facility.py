from sqlalchemy.ext.asyncio import AsyncSession
from app.repositories.facility import FacilityRepository
from app.schemas.facility import FacilityResponse
from typing import List, Optional


class FacilityService:
    """Core logic coordinator for Facility query and location search operations."""

    @staticmethod
    async def get_facilities(db: AsyncSession) -> List[FacilityResponse]:
        """Fetch all Facilities with coordinates."""
        repo = FacilityRepository(db)
        facilities = await repo.get_all_with_coords()
        return [
            FacilityResponse(
                id=fac.id,
                name=fac.name,
                type=fac.type,
                lat=fac.latitude,
                lng=fac.longitude,
                landmark=fac.landmark,
                status=fac.status,
                opening_time=fac.opening_time,
                closing_time=fac.closing_time,
                beds_available=getattr(fac, "beds_available", None),
                doctors_on_duty=getattr(fac, "doctors_on_duty", None),
                contact_number=getattr(fac, "contact_number", None),
            )
            for fac in facilities
        ]

    @staticmethod
    async def get_nearby_facilities(
        lat: float,
        lng: float,
        radius_km: float,
        db: AsyncSession,
        facility_type: Optional[str] = None,
    ) -> List[FacilityResponse]:
        """Execute nearby Haversine radius query and map results to response schema."""
        repo = FacilityRepository(db)
        rows = await repo.get_nearby(
            lat=lat,
            lng=lng,
            radius_km=radius_km,
            facility_type=facility_type,
        )
        return [
            FacilityResponse(
                id=fac.id,
                name=fac.name,
                type=fac.type,
                lat=fac.latitude,
                lng=fac.longitude,
                landmark=fac.landmark,
                status=fac.status,
                opening_time=fac.opening_time,
                closing_time=fac.closing_time,
                beds_available=getattr(fac, "beds_available", None),
                doctors_on_duty=getattr(fac, "doctors_on_duty", None),
                contact_number=getattr(fac, "contact_number", None),
                distance_km=round(dist_km, 2),
            )
            for fac, dist_km in rows
        ]
