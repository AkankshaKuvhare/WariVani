from app.repositories.base import BaseRepository
from app.models.audit_log import AuditLog
from sqlalchemy.ext.asyncio import AsyncSession

class AuditLogRepository(BaseRepository[AuditLog]):
    """AuditLog database operations handler mapping log insertions."""
    
    def __init__(self, db: AsyncSession):
        super().__init__(AuditLog, db)
