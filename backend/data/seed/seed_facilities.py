import os
import json
import asyncio
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from os.path import abspath, dirname, join, exists

from app.core.database import SessionLocal, engine
from app.core.logging import logger
from app.models.facility import Facility

CURRENT_DIR = dirname(abspath(__file__)) if "__file__" in locals() else "."
FACILITIES_DIR = join(dirname(CURRENT_DIR), "facilities")


async def seed_facilities(db: AsyncSession) -> None:
    """Ingests JSON facility records using plain lat/lng columns (no PostGIS required)."""
    logger.info("Starting ingestion of facilities...")

    facility_files = [
        {"file": "medical_camps.json",  "type": "MedicalCamp"},
        {"file": "water_points.json",   "type": "WaterPoint"},
        {"file": "toilets.json",        "type": "Toilet"},
        {"file": "help_centers.json",   "type": "HelpCenter"},
    ]

    for item in facility_files:
        filepath = join(FACILITIES_DIR, item["file"])
        if not exists(filepath):
            logger.warning(f"Facilities file not found at {filepath}, skipping category.")
            continue

        try:
            with open(filepath, "r", encoding="utf-8") as f:
                facilities_data = json.load(f)

            for fac in facilities_data:
                name        = fac.get("name")
                lat         = fac.get("lat")
                lng         = fac.get("lng")
                landmark    = fac.get("landmark")
                status      = fac.get("status", "Active")
                open_time   = fac.get("opening_time", "24/7")
                close_time  = fac.get("closing_time", "24/7")
                beds        = fac.get("beds_available")
                doctors     = fac.get("doctors_on_duty")
                contact     = fac.get("contact_number")

                if not name or lat is None or lng is None:
                    logger.warning(f"Invalid facility record in {item['file']}, skipping row.")
                    continue

                q_fac = await db.execute(
                    select(Facility).filter(Facility.name == name, Facility.type == item["type"])
                )
                db_fac = q_fac.scalars().first()

                if not db_fac:
                    db_fac = Facility(
                        name=name,
                        type=item["type"],
                        latitude=lat,
                        longitude=lng,
                        landmark=landmark,
                        status=status,
                        opening_time=open_time,
                        closing_time=close_time,
                        beds_available=beds,
                        doctors_on_duty=doctors,
                        contact_number=contact,
                    )
                    db.add(db_fac)
                    logger.info(f"Ingested Facility: {name} ({item['type']})")
                else:
                    db_fac.latitude        = lat
                    db_fac.longitude       = lng
                    db_fac.landmark        = landmark
                    db_fac.status          = status
                    db_fac.opening_time    = open_time
                    db_fac.closing_time    = close_time
                    db_fac.beds_available  = beds
                    db_fac.doctors_on_duty = doctors
                    db_fac.contact_number  = contact
                    db.add(db_fac)
                    logger.info(f"Updated Facility: {name} ({item['type']})")

            await db.commit()

        except Exception as e:
            await db.rollback()
            logger.error(f"Failure during facilities ingestion for {item['file']}: {e}")

    logger.info("Facilities ingestion completed.")


async def main():
    async with SessionLocal() as db:
        await seed_facilities(db)
    await engine.dispose()


if __name__ == "__main__":
    asyncio.run(main())
