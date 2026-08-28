from sqlalchemy import Column, Integer, String
from app.core.database import Base

class EmergencyContact(Base):
    __tablename__ = "emergency_contacts"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), nullable=False)
    designation = Column(String(100), nullable=False)
    phone_number = Column(String(50), nullable=False)
    location_name = Column(String(150), nullable=True)
    category = Column(String(50), default="Helpline", nullable=False)  # Medical, Police, Administrative, Helpline
