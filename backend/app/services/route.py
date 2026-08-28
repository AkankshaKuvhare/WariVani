from sqlalchemy.ext.asyncio import AsyncSession
from app.repositories.route import RouteRepository
from app.schemas.route import RouteResponse, RouteCheckpointResponse
from typing import List, Optional


class RouteService:
    """Core logic coordinator for static Route and checkpoints query operations."""

    @staticmethod
    async def get_routes(db: AsyncSession) -> List[RouteResponse]:
        """Fetch all Routes with eagerly loaded checkpoints and geometry."""
        repo = RouteRepository(db)
        routes = await repo.get_all_with_checkpoints()

        result = []
        for r in routes:
            geom_coords = await repo.get_route_geometry_coords(r.id)
            checkpoints_res = [
                RouteCheckpointResponse(
                    id=cp.id,
                    name=cp.name,
                    sequence_order=cp.sequence_order,
                    lat=cp.latitude,
                    lng=cp.longitude,
                    distance_from_start=cp.distance_from_start,
                    halt_duration_hours=cp.halt_duration_hours,
                    is_major_halt=cp.is_major_halt,
                )
                for cp in r.checkpoints
            ]
            result.append(RouteResponse(
                id=r.id,
                name=r.name,
                description=r.description,
                checkpoints=checkpoints_res,
                geometry_coords=geom_coords,
            ))
        return result

    @staticmethod
    async def get_route_by_id(route_id: int, db: AsyncSession) -> Optional[RouteResponse]:
        """Fetch a specific Route with checkpoints and path geometry."""
        repo = RouteRepository(db)
        route = await repo.get_with_checkpoints(route_id)
        if not route:
            return None

        checkpoints = await repo.get_route_checkpoints(route_id)
        checkpoints_res = [
            RouteCheckpointResponse(
                id=cp.id,
                name=cp.name,
                sequence_order=cp.sequence_order,
                lat=cp.latitude,
                lng=cp.longitude,
                distance_from_start=cp.distance_from_start,
                halt_duration_hours=cp.halt_duration_hours,
                is_major_halt=cp.is_major_halt,
            )
            for cp in checkpoints
        ]

        geom_coords = await repo.get_route_geometry_coords(route_id)

        return RouteResponse(
            id=route.id,
            name=route.name,
            description=route.description,
            checkpoints=checkpoints_res,
            geometry_coords=geom_coords,
        )

    @staticmethod
    async def get_routes_by_name(name: str, db: AsyncSession) -> List[RouteResponse]:
        """Filter routes by name substring (case-insensitive)."""
        all_routes = await RouteService.get_routes(db)
        name_lower = name.lower()
        return [r for r in all_routes if name_lower in r.name.lower()]
