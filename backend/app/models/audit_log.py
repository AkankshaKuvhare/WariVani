from sqlalchemy import Column, Integer, String, Text, DateTime, func
from app.core.database import Base

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    action = Column(String(100), nullable=False)  # "Missing report created", "Status updated", "Palkhi updated", etc.
    timestamp = Column(DateTime, default=func.now(), nullable=False)
    source = Column(String(50), nullable=False)  # "Web", "PWA", "Phone Agent"
    details = Column(Text, nullable=True)
