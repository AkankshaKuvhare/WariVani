from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from uuid import UUID

class MissingPersonBase(BaseModel):
    name: str = Field(..., max_length=100, description="Full name of the missing pilgrim")
    age: int = Field(..., ge=0, le=120, description="Age of the missing pilgrim")
    gender: str = Field(..., max_length=50, description="Gender of the missing pilgrim")
    description: Optional[str] = Field(None, description="Detailed physical description or notes")
    clothing: Optional[str] = Field(None, max_length=200, description="Clothing worn when last seen")
    last_seen: str = Field(..., max_length=200, description="Landmark or village checkpoint last seen")
    last_seen_time: Optional[str] = Field(None, max_length=100, description="Approximate time last seen")
    phone_number: str = Field(..., max_length=50, description="Contact phone number of reporter")
    contact_person: str = Field(..., max_length=100, description="Emergency relationship / reporter name")

class MissingPersonCreate(MissingPersonBase):
    pass

class MissingPersonUpdate(BaseModel):
    name: Optional[str] = Field(None, max_length=100)
    age: Optional[int] = Field(None, ge=0, le=120)
    gender: Optional[str] = Field(None, max_length=50)
    description: Optional[str] = None
    clothing: Optional[str] = Field(None, max_length=200)
    last_seen: Optional[str] = Field(None, max_length=200)
    last_seen_time: Optional[str] = Field(None, max_length=100)
    phone_number: Optional[str] = Field(None, max_length=50)
    contact_person: Optional[str] = Field(None, max_length=100)
    status: Optional[str] = Field(None, description="Status: Missing, Found, In Progress")

class MissingPersonResponse(MissingPersonBase):
    id: UUID
    ticket_id: str
    status: str
    created_at: datetime

    class Config:
        from_attributes = True
