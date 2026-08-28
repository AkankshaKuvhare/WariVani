from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional

class PalkhiBase(BaseModel):
    name: str = Field(..., max_length=100)
    saint: str = Field(..., max_length=100)
    current_checkpoint: str = Field(..., max_length=100)
    next_checkpoint: str = Field(..., max_length=100)
    speed: str = Field(default="0.0 km/h", max_length=50)

class PalkhiCreate(PalkhiBase):
    lat: float = Field(..., description="Current GPS Latitude")
    lng: float = Field(..., description="Current GPS Longitude")

class PalkhiResponse(PalkhiBase):
    id: int
    lat: float = Field(..., description="Current GPS Latitude coordinate")
    lng: float = Field(..., description="Current GPS Longitude coordinate")
    estimated_arrival: Optional[str] = Field(None, description="Estimated arrival time at next checkpoint")
    pilgrims_count: Optional[int] = Field(0, description="Approximate count of participating warkaris")
    last_updated: datetime

    class Config:
        from_attributes = True
