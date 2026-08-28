from sqlalchemy.ext.asyncio import AsyncSession
from app.repositories.missing_person import MissingPersonRepository
from app.repositories.audit_log import AuditLogRepository
from app.models.missing_person import MissingPerson
from app.models.audit_log import AuditLog
from app.schemas.missing_person import MissingPersonCreate, MissingPersonUpdate, MissingPersonResponse
import random
from typing import List, Optional

class MissingPersonService:
    """Core logic coordinator for Missing Person report registry and status transitions."""

    @staticmethod
    async def create_report(
        data: MissingPersonCreate,
        db: AsyncSession,
        source: str = "Web"
    ) -> MissingPersonResponse:
        """Create a new report, generate a unique WR-XXXXX ticket ID, and write audit trail records."""
        repo = MissingPersonRepository(db)
        audit_repo = AuditLogRepository(db)

        # Loop until a completely unique ticket ID is generated
        while True:
            ticket_id = f"WR-{random.randint(10000, 99999)}"
            existing = await repo.get_by_ticket_id(ticket_id)
            if not existing:
                break

        db_obj = MissingPerson(
            name=data.name,
            age=data.age,
            gender=data.gender,
            description=data.description,
            clothing=data.clothing,
            last_seen=data.last_seen,
            last_seen_time=data.last_seen_time,
            phone_number=data.phone_number,
            contact_person=data.contact_person,
            ticket_id=ticket_id,
            status="Missing"
        )
        created_obj = await repo.create(db_obj)

        # Record event in the AuditLog
        audit = AuditLog(
            action="Missing Person Registered",
            source=source,
            details=f"Ticket {ticket_id} created for pilgrim {data.name} (Age: {data.age})"
        )
        await audit_repo.create(audit)

        return MissingPersonResponse.model_validate(created_obj)

    @staticmethod
    async def get_reports(db: AsyncSession) -> List[MissingPersonResponse]:
        """Fetch all missing person reports logged in the registry."""
        repo = MissingPersonRepository(db)
        reports = await repo.get_all()
        return [MissingPersonResponse.model_validate(r) for r in reports]

    @staticmethod
    async def get_report_by_ticket(ticket_id: str, db: AsyncSession) -> Optional[MissingPersonResponse]:
        """Query a search ticket by its ticket ID (e.g. WR-XXXXX)."""
        repo = MissingPersonRepository(db)
        report = await repo.get_by_ticket_id(ticket_id)
        if not report:
            return None
        return MissingPersonResponse.model_validate(report)

    @staticmethod
    async def update_status(
        ticket_id: str,
        update_data: MissingPersonUpdate,
        db: AsyncSession,
        source: str = "Web"
    ) -> Optional[MissingPersonResponse]:
        """Modify fields or transitions status badges (e.g. Found) and register audit logs."""
        repo = MissingPersonRepository(db)
        audit_repo = AuditLogRepository(db)

        db_obj = await repo.get_by_ticket_id(ticket_id)
        if not db_obj:
            return None

        # Convert Pydantic update object to dict, excluding unset fields
        patch_dict = update_data.model_dump(exclude_unset=True)
        updated_obj = await repo.update(db_obj, patch_dict)

        # Log status transition actions
        if "status" in patch_dict:
            audit = AuditLog(
                action="Missing Person Status Transition",
                source=source,
                details=f"Ticket {ticket_id} status updated to: '{patch_dict['status']}'"
            )
            await audit_repo.create(audit)

        return MissingPersonResponse.model_validate(updated_obj)
