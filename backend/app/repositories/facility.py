import math
from typing import List, Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.repositories.base import BaseRepository
from app.models.facility import Facility


def _haversine_km(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    """Pure-Python Haversine distance between two GPS coordinates (in km)."""
    R = 6371.0
    dlat = math.radians(lat2 - lat1)
    dlng = math.radians(lng2 - lng1)
    a = math.sin(dlat / 2) ** 2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlng / 2) ** 2
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


class FacilityRepository(BaseRepository[Facility]):
    """Facility database query operations handler (plain lat/lng, no PostGIS required)."""

    def __init__(self, db: AsyncSession):
        super().__init__(Facility, db)

    async def get_all_with_coords(self) -> List[Facility]:
        """Retrieve all Facility instances (coordinates are plain Float columns)."""
        result = await self.db.execute(select(Facility))
        return result.scalars().all()

    async def get_nearby(
        self,
        lat: float,
        lng: float,
        radius_km: float = 5.0,
        limit: int = 20,
        facility_type: Optional[str] = None,
    ) -> List[tuple]:
        """
        Return facilities within radius_km of (lat, lng) using Haversine distance.
        Returns list of (Facility, distance_km) tuples sorted by proximity.
        """
        query = select(Facility)
        if facility_type:
            query = query.filter(Facility.type == facility_type)

        result = await self.db.execute(query)
        facilities = result.scalars().all()

        nearby = []
        for fac in facilities:
            dist_km = _haversine_km(lat, lng, fac.latitude, fac.longitude)
            if dist_km <= radius_km:
                nearby.append((fac, dist_km))

        nearby.sort(key=lambda x: x[1])
        return nearby[:limit]
