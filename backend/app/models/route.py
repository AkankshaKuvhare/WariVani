from sqlalchemy import Column, Integer, String, Float, Boolean, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.core.database import Base


class Route(Base):
    __tablename__ = "routes"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False, unique=True)
    description = Column(String(500), nullable=True)

    # Relationships
    checkpoints = relationship(
        "RouteCheckpoint",
        back_populates="route",
        cascade="all, delete-orphan",
        order_by="RouteCheckpoint.sequence_order",
    )
    geometry = relationship(
        "RouteGeometry",
        back_populates="route",
        uselist=False,
        cascade="all, delete-orphan",
    )


class RouteCheckpoint(Base):
    __tablename__ = "route_checkpoints"

    id = Column(Integer, primary_key=True, index=True)
    route_id = Column(Integer, ForeignKey("routes.id", ondelete="CASCADE"), nullable=False)
    name = Column(String(100), nullable=False)
    sequence_order = Column(Integer, nullable=False)

    # Plain lat/lng instead of PostGIS POINT — no PostGIS extension required
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)

    distance_from_start = Column(Float, nullable=False)   # in KM
    halt_duration_hours = Column(Float, default=0.0, nullable=False)
    is_major_halt = Column(Boolean, default=False, nullable=False)

    # Relationships
    route = relationship("Route", back_populates="checkpoints")


class RouteGeometry(Base):
    __tablename__ = "route_geometries"

    id = Column(Integer, primary_key=True, index=True)
    route_id = Column(Integer, ForeignKey("routes.id", ondelete="CASCADE"), nullable=False, unique=True)

    # GeoJSON LineString stored as Text — no PostGIS extension required
    path_geojson = Column(Text, nullable=False)

    # Relationships
    route = relationship("Route", back_populates="geometry")
