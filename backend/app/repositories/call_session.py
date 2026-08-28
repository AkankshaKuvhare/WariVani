from app.repositories.base import BaseRepository
from app.models.call_session import CallSession
from sqlalchemy.ext.asyncio import AsyncSession

class CallSessionRepository(BaseRepository[CallSession]):
    """CallSession database operations mapping client connection sessions."""
    
    def __init__(self, db: AsyncSession):
        super().__init__(CallSession, db)
