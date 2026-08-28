from pydantic import BaseModel, Field
from typing import Optional

class FacilityBase(BaseModel):
    name: str = Field(..., max_length=150)
    type: str = Field(..., description="Facility type: MedicalCamp, PoliceBooth, WaterPoint, HelpCenter")
    lat: float = Field(..., description="GPS Latitude coordinate")
    lng: float = Field(..., description="GPS Longitude coordinate")
    landmark: Optional[str] = Field(None, max_length=200)
    status: str = Field(default="Active", description="Operational status: Active, Busy, Inactive")
    opening_time: str = Field(default="24/7", max_length=50)
    closing_time: str = Field(default="24/7", max_length=50)

class FacilityCreate(FacilityBase):
    pass

class FacilityResponse(FacilityBase):
    id: int

    # Distance calculated dynamically on nearby queries
    distance_km: Optional[float] = Field(None, description="Calculated distance in KM from pilgrim coordinates")

    # Capacity and contact info
    beds_available: Optional[int] = Field(None, description="Available beds (medical camps only)")
    doctors_on_duty: Optional[int] = Field(None, description="Doctors currently on duty")
    contact_number: Optional[str] = Field(None, description="Facility contact phone number")

    class Config:
        from_attributes = True
