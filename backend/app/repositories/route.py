import json
from typing import Optional, List
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession
from app.repositories.base import BaseRepository
from app.models.route import Route, RouteCheckpoint, RouteGeometry


class RouteRepository(BaseRepository[Route]):
    """Route, Checkpoints, and RouteGeometry query operations handler (plain lat/lng, no PostGIS)."""

    def __init__(self, db: AsyncSession):
        super().__init__(Route, db)

    async def get_all_with_checkpoints(self) -> List[Route]:
        """Fetch all Routes with checkpoints eagerly loaded."""
        result = await self.db.execute(
            select(Route).options(selectinload(Route.checkpoints))
        )
        return result.scalars().all()

    async def get_with_checkpoints(self, route_id: int) -> Optional[Route]:
        """Fetch Route with relationship checkpoints eagerly loaded."""
        result = await self.db.execute(
            select(Route)
            .filter(Route.id == route_id)
            .options(selectinload(Route.checkpoints))
        )
        return result.scalars().first()

    async def get_route_geometry(self, route_id: int) -> Optional[RouteGeometry]:
        """Retrieve path GeoJSON geometry record mapped to a route."""
        result = await self.db.execute(
            select(RouteGeometry).filter(RouteGeometry.route_id == route_id)
        )
        return result.scalars().first()

    async def get_route_checkpoints(self, route_id: int) -> List[RouteCheckpoint]:
        """Retrieve sequence-ordered checkpoints list for a specific route."""
        result = await self.db.execute(
            select(RouteCheckpoint)
            .filter(RouteCheckpoint.route_id == route_id)
            .order_by(RouteCheckpoint.sequence_order)
        )
        return result.scalars().all()

    async def get_route_geometry_coords(self, route_id: int) -> Optional[List]:
        """
        Retrieve [[lat, lng], ...] coordinates from the stored GeoJSON text.
        GeoJSON format is [lng, lat] — we swap to [lat, lng] for frontend.
        """
        geom = await self.get_route_geometry(route_id)
        if not geom or not geom.path_geojson:
            return None
        data = json.loads(geom.path_geojson)
        return [[point[1], point[0]] for point in data.get("coordinates", [])]
