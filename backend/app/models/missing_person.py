import uuid
from sqlalchemy import Column, Integer, String, Text, DateTime, func
from sqlalchemy.dialects.postgresql import UUID
from app.core.database import Base

class MissingPerson(Base):
    __tablename__ = "missing_persons"

    # UUID primary key for secure client telemetry access
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    ticket_id = Column(String(50), nullable=False, unique=True, index=True)
    name = Column(String(100), nullable=False)
    age = Column(Integer, nullable=False)
    gender = Column(String(50), nullable=False)
    description = Column(Text, nullable=True)
    clothing = Column(String(200), nullable=True)
    last_seen = Column(String(200), nullable=False)
    last_seen_time = Column(String(100), nullable=True)
    phone_number = Column(String(50), nullable=False)
    contact_person = Column(String(100), nullable=False)
    status = Column(String(50), default="Missing", nullable=False)  # Missing, Found, In Progress
    created_at = Column(DateTime, default=func.now(), nullable=False)
