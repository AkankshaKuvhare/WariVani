from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.dependencies import get_db
from app.services.route import RouteService
from app.schemas.route import RouteResponse
from typing import List, Optional

router = APIRouter(prefix="/routes", tags=["Routes"])

@router.get("", response_model=List[RouteResponse])
async def get_all_routes(
    name: Optional[str] = None,
    db: AsyncSession = Depends(get_db)
):
    """Retrieve list of all static routes (e.g. Sant Dnyaneshwar/Tukaram route). Supports name filtering."""
    if name:
        return await RouteService.get_routes_by_name(name, db)
    return await RouteService.get_routes(db)

@router.get("/{route_id}", response_model=RouteResponse)
async def get_route_details(route_id: int, db: AsyncSession = Depends(get_db)):
    """Retrieve details for a specific route including LineString path coordinates and ordered checkpoints stops."""
    route = await RouteService.get_route_by_id(route_id, db)
    if not route:
        raise HTTPException(status_code=404, detail="Route not found")
    return route
