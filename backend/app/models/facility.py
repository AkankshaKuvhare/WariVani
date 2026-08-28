from sqlalchemy import Column, Integer, String, Float
from app.core.database import Base


class Facility(Base):
    __tablename__ = "facilities"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), nullable=False)
    type = Column(String(50), nullable=False)  # MedicalCamp, PoliceBooth, WaterPoint, HelpCenter, Toilet

    # Plain lat/lng instead of PostGIS POINT — no PostGIS extension required
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)

    landmark = Column(String(200), nullable=True)
    status = Column(String(50), default="Active", nullable=False)   # Active, Busy, Inactive
    opening_time = Column(String(50), default="24/7", nullable=False)
    closing_time = Column(String(50), default="24/7", nullable=False)

    # Capacity info (optional)
    beds_available = Column(Integer, nullable=True)
    doctors_on_duty = Column(Integer, nullable=True)
    contact_number = Column(String(50), nullable=True)
