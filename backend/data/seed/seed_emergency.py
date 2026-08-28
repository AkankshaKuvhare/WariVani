import os
import json
import asyncio
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from os.path import abspath, dirname, join, exists

from app.core.database import SessionLocal, engine
from app.core.logging import logger
from app.models.emergency_contact import EmergencyContact

CURRENT_DIR = dirname(abspath(__file__)) if "__file__" in locals() else "."
EMERGENCY_DIR = join(dirname(CURRENT_DIR), "emergency")

async def seed_emergency(db: AsyncSession) -> None:
    """Ingests JSON official emergency contacts into database."""
    logger.info("Starting ingestion of emergency contacts...")

    filepath = join(EMERGENCY_DIR, "contacts.json")
    if not exists(filepath):
        logger.error(f"Emergency contacts file not found at {filepath}, skipping.")
        return

    try:
        with open(filepath, "r", encoding="utf-8") as f:
            contacts_data = json.load(f)

        for item in contacts_data:
            name = item.get("name")
            desig = item.get("designation")
            phone = item.get("phone_number")
            loc = item.get("location_name")
            cat = item.get("category", "Helpline")

            if not name or not desig or not phone:
                logger.warning(f"Invalid emergency contact record in {filepath}, skipping row.")
                continue

            # Ignore duplicates: check if contact exists
            q_contact = await db.execute(
                select(EmergencyContact)
                .filter(EmergencyContact.name == name, EmergencyContact.phone_number == phone)
            )
            db_contact = q_contact.scalars().first()

            if not db_contact:
                db_contact = EmergencyContact(
                    name=name,
                    designation=desig,
                    phone_number=phone,
                    location_name=loc,
                    category=cat
                )
                db.add(db_contact)
                logger.info(f"Ingested Emergency Contact: {name} ({cat})")
            else:
                db_contact.designation = desig
                db_contact.location_name = loc
                db_contact.category = cat
                db.add(db_contact)
                logger.info(f"Updated existing Emergency Contact details: {name}")

        await db.commit()

    except Exception as e:
        await db.rollback()
        logger.error(f"Failure during emergency contacts ingestion: {e}")

    logger.info("Emergency contacts ingestion completed.")

async def main():
    async with SessionLocal() as db:
        await seed_emergency(db)
    await engine.dispose()

if __name__ == "__main__":
    asyncio.run(main())
