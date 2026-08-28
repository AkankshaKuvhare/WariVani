from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from uuid import UUID

class CallSessionBase(BaseModel):
    phone_number: str = Field(..., max_length=50, description="Caller phone number")
    call_status: str = Field(..., max_length=50, description="Call status: Connected, Disconnected, Failed")

class CallSessionCreate(CallSessionBase):
    pass

class CallSessionResponse(CallSessionBase):
    id: UUID
    started_at: datetime
    ended_at: Optional[datetime]

    class Config:
        from_attributes = True
