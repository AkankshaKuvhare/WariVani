from sqlalchemy import Column, Integer, String, Float, DateTime, func
from app.core.database import Base


class Palkhi(Base):
    __tablename__ = "palkhis"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False, unique=True)
    saint = Column(String(100), nullable=False)

    # Plain lat/lng instead of PostGIS POINT — no PostGIS extension required
    latitude = Column(Float, nullable=False, default=18.5204)
    longitude = Column(Float, nullable=False, default=73.8567)

    current_checkpoint = Column(String(100), nullable=False)
    next_checkpoint = Column(String(100), nullable=False)
    speed = Column(String(50), default="0.0 km/h", nullable=False)
    estimated_arrival = Column(String(100), nullable=True)
    route_name = Column(String(100), nullable=True)
    pilgrims_count = Column(Integer, default=0, nullable=False)
    last_updated = Column(DateTime, default=func.now(), onupdate=func.now(), nullable=False)
