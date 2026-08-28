from pydantic import BaseModel, Field
from typing import Optional

class EmergencyContactBase(BaseModel):
    name: str = Field(..., max_length=150, description="Name of contact officer / helper desk")
    designation: str = Field(..., max_length=100, description="Department role title")
    phone_number: str = Field(..., max_length=50, description="Official phone contact number")
    location_name: Optional[str] = Field(None, max_length=150, description="Assigned halt checkpoint location if any")
    category: str = Field(default="Helpline", max_length=50, description="Category: Medical, Police, Administrative, Helpline")

class EmergencyContactCreate(EmergencyContactBase):
    pass

class EmergencyContactResponse(EmergencyContactBase):
    id: int

    class Config:
        from_attributes = True
