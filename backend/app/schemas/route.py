from pydantic import BaseModel, Field
from typing import List, Optional

class PointCoordinates(BaseModel):
    lat: float = Field(..., description="Latitude of the location")
    lng: float = Field(..., description="Longitude of the location")

class RouteCheckpointBase(BaseModel):
    name: str = Field(..., max_length=100)
    sequence_order: int = Field(..., description="Chronological stop order")
    lat: float = Field(..., description="Latitude coordinate")
    lng: float = Field(..., description="Longitude coordinate")
    distance_from_start: float = Field(..., description="Accumulated distance from starting stop in KM")
    halt_duration_hours: float = Field(default=0.0, description="Halt duration at this stop")
    is_major_halt: bool = Field(default=False, description="Flag representing major overnight rest halt")

class RouteCheckpointCreate(RouteCheckpointBase):
    pass

class RouteCheckpointResponse(RouteCheckpointBase):
    id: int

    class Config:
        from_attributes = True

class RouteGeometryBase(BaseModel):
    # LineString list of coordinates [[lat, lng], [lat, lng], ...]
    coordinates: List[List[float]] = Field(..., description="List of [lat, lng] coordinates forming the path polyline")

class RouteGeometryCreate(RouteGeometryBase):
    pass

class RouteGeometryResponse(RouteGeometryBase):
    id: int
    route_id: int

    class Config:
        from_attributes = True

class RouteBase(BaseModel):
    name: str = Field(..., max_length=100)
    description: Optional[str] = Field(None, max_length=500)

class RouteCreate(RouteBase):
    pass

class RouteResponse(RouteBase):
    id: int
    checkpoints: List[RouteCheckpointResponse] = []
    
    # Optional geometry coordinates
    geometry_coords: Optional[List[List[float]]] = None

    class Config:
        from_attributes = True
