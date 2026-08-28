from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional

class AuditLogBase(BaseModel):
    action: str = Field(..., max_length=100, description="Log action performed")
    source: str = Field(..., max_length=50, description="Source context: Web, PWA, Phone Agent")
    details: Optional[str] = Field(None, description="Details or parameters logged")

class AuditLogCreate(AuditLogBase):
    pass

class AuditLogResponse(AuditLogBase):
    id: int
    timestamp: datetime

    class Config:
        from_attributes = True
