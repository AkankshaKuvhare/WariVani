import os
import json
from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional

router = APIRouter(prefix="/alerts", tags=["Alerts"])

class AlertResponse(BaseModel):
    id: int
    title: str
    message: str
    severity: str  # warning, critical, info
    location: Optional[str] = None
    updated_at: str
    active: bool

ALERTS_FILE = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))), "data", "alerts", "alerts.json")

@router.get("", response_model=List[AlertResponse])
async def get_active_alerts():
    """Retrieve official live traffic, weather, and route diversion alert notices."""
    if not os.path.exists(ALERTS_FILE):
        return []
    try:
        with open(ALERTS_FILE, "r", encoding="utf-8") as f:
            alerts = json.load(f)
        return [a for a in alerts if a.get("active", True)]
    except Exception:
        return []
