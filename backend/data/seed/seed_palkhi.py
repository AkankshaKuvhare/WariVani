import asyncio
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import SessionLocal, engine
from app.core.logging import logger
from app.models.palkhi import Palkhi


async def seed_palkhi(db: AsyncSession) -> None:
    """Ingests baseline Palkhi active telemetry records using plain lat/lng (no PostGIS required)."""
    logger.info("Starting ingestion of Palkhi details...")

    palkhi_groups = [
        {
            "id": 1,
            "name": "Sant Dnyaneshwar Maharaj Palkhi",
            "saint": "Sant Dnyaneshwar Maharaj",
            "lat": 18.676,
            "lng": 73.898,
            "current_checkpoint": "Alandi Temple Start",
            "next_checkpoint": "Pune City (Halt)",
            "speed": "0.0 km/h",
            "estimated_arrival": "2026-07-10 08:00",
            "route_name": "Sant Dnyaneshwar Maharaj Palkhi Route",
            "pilgrims_count": 500000,
        },
        {
            "id": 2,
            "name": "Sant Tukaram Maharaj Palkhi",
            "saint": "Sant Tukaram Maharaj",
            "lat": 18.718,
            "lng": 73.769,
            "current_checkpoint": "Dehu Temple Start",
            "next_checkpoint": "Pune City (Halt)",
            "speed": "0.0 km/h",
            "estimated_arrival": "2026-07-10 10:00",
            "route_name": "Sant Tukaram Maharaj Palkhi Route",
            "pilgrims_count": 300000,
        },
    ]

    try:
        for pg in palkhi_groups:
            q_palkhi = await db.execute(select(Palkhi).filter(Palkhi.id == pg["id"]))
            db_palkhi = q_palkhi.scalars().first()

            if not db_palkhi:
                db_palkhi = Palkhi(
                    id=pg["id"],
                    name=pg["name"],
                    saint=pg["saint"],
                    latitude=pg["lat"],
                    longitude=pg["lng"],
                    current_checkpoint=pg["current_checkpoint"],
                    next_checkpoint=pg["next_checkpoint"],
                    speed=pg["speed"],
                    estimated_arrival=pg["estimated_arrival"],
                    route_name=pg["route_name"],
                    pilgrims_count=pg["pilgrims_count"],
                )
                db.add(db_palkhi)
                logger.info(f"Ingested Palkhi: {pg['name']} (ID: {pg['id']})")
            else:
                db_palkhi.latitude           = pg["lat"]
                db_palkhi.longitude          = pg["lng"]
                db_palkhi.current_checkpoint = pg["current_checkpoint"]
                db_palkhi.next_checkpoint    = pg["next_checkpoint"]
                db_palkhi.speed              = pg["speed"]
                db_palkhi.estimated_arrival  = pg["estimated_arrival"]
                db_palkhi.route_name         = pg["route_name"]
                db_palkhi.pilgrims_count     = pg["pilgrims_count"]
                db.add(db_palkhi)
                logger.info(f"Updated Palkhi: {pg['name']} (ID: {pg['id']})")

        await db.commit()

    except Exception as e:
        await db.rollback()
        logger.error(f"Failure during Palkhi seeding: {e}")

    logger.info("Palkhi seeding completed.")


async def main():
    async with SessionLocal() as db:
        await seed_palkhi(db)
    await engine.dispose()


if __name__ == "__main__":
    asyncio.run(main())
