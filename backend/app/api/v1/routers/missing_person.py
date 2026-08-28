from fastapi import APIRouter, Depends, HTTPException, Header
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.dependencies import get_db
from app.services.missing_person import MissingPersonService
from app.schemas.missing_person import MissingPersonCreate, MissingPersonUpdate, MissingPersonResponse
from typing import List, Optional

router = APIRouter(prefix="/missing-person", tags=["Missing Persons"])

@router.post("", response_model=MissingPersonResponse)
async def register_missing_person_report(
    data: MissingPersonCreate,
    x_source: Optional[str] = Header("Web", alias="X-Source-Channel"),
    db: AsyncSession = Depends(get_db)
):
    """Register a new missing pilgrim search report. Generates a unique WR-XXXXX ticket ID."""
    return await MissingPersonService.create_report(data, db, source=x_source)

@router.get("", response_model=List[MissingPersonResponse])
async def get_all_missing_reports(db: AsyncSession = Depends(get_db)):
    """Retrieve list of all registered search and rescue reports."""
    return await MissingPersonService.get_reports(db)

@router.get("/{ticket_id}", response_model=MissingPersonResponse)
async def get_missing_report_details(ticket_id: str, db: AsyncSession = Depends(get_db)):
    """Query a search ticket report details by its ticket ID (e.g. WR-XXXXX)."""
    report = await MissingPersonService.get_report_by_ticket(ticket_id, db)
    if not report:
        raise HTTPException(status_code=404, detail="Missing person ticket not found")
    return report

@router.patch("/{ticket_id}", response_model=MissingPersonResponse)
async def patch_missing_report(
    ticket_id: str,
    update_data: MissingPersonUpdate,
    x_source: Optional[str] = Header("Web", alias="X-Source-Channel"),
    db: AsyncSession = Depends(get_db)
):
    """Modify search ticket details or transition status (e.g., from Missing to Found). Logs audit trails."""
    report = await MissingPersonService.update_status(ticket_id, update_data, db, source=x_source)
    if not report:
        raise HTTPException(status_code=404, detail="Missing person ticket not found")
    return report
