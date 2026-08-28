import os
import json
import asyncio
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from os.path import abspath, dirname, join, exists

from app.core.database import SessionLocal, engine
from app.core.logging import logger
from app.models.route import Route, RouteCheckpoint

CURRENT_DIR = dirname(abspath(__file__)) if "__file__" in locals() else "."
CHECKPOINTS_DIR = join(dirname(CURRENT_DIR), "checkpoints")


async def seed_checkpoints(db: AsyncSession) -> None:
    """Ingests JSON route checkpoints using plain lat/lng columns (no PostGIS required)."""
    logger.info("Starting ingestion of route checkpoints...")

    checkpoint_files = [
        {"file": "dnyaneshwar_checkpoints.json", "route_name": "Sant Dnyaneshwar Maharaj Palkhi Route"},
        {"file": "tukaram_checkpoints.json",     "route_name": "Sant Tukaram Maharaj Palkhi Route"},
    ]

    for item in checkpoint_files:
        filepath = join(CHECKPOINTS_DIR, item["file"])
        if not exists(filepath):
            logger.error(f"Checkpoints file not found at {filepath}, skipping.")
            continue

        q_route = await db.execute(select(Route).filter(Route.name == item["route_name"]))
        route = q_route.scalars().first()

        if not route:
            logger.error(f"Route '{item['route_name']}' not found — seed routes first!")
            continue

        try:
            with open(filepath, "r", encoding="utf-8") as f:
                checkpoints_data = json.load(f)

            for cp in checkpoints_data:
                name = cp.get("name")
                seq  = cp.get("sequence_order")
                lat  = cp.get("lat")
                lng  = cp.get("lng")
                dist = cp.get("distance_from_start")
                halt = cp.get("halt_duration_hours", 0.0)
                major = cp.get("is_major_halt", False)

                if not name or seq is None or lat is None or lng is None or dist is None:
                    logger.warning(f"Invalid checkpoint in {item['file']}, skipping row.")
                    continue

                q_cp = await db.execute(
                    select(RouteCheckpoint).filter(
                        RouteCheckpoint.route_id == route.id,
                        RouteCheckpoint.sequence_order == seq
                    )
                )
                db_cp = q_cp.scalars().first()

                if not db_cp:
                    db_cp = RouteCheckpoint(
                        route_id=route.id,
                        name=name,
                        sequence_order=seq,
                        latitude=lat,
                        longitude=lng,
                        distance_from_start=dist,
                        halt_duration_hours=halt,
                        is_major_halt=major,
                    )
                    db.add(db_cp)
                    logger.info(f"Ingested Checkpoint '{name}' (Seq: {seq})")
                else:
                    db_cp.name = name
                    db_cp.latitude = lat
                    db_cp.longitude = lng
                    db_cp.distance_from_start = dist
                    db_cp.halt_duration_hours = halt
                    db_cp.is_major_halt = major
                    db.add(db_cp)
                    logger.info(f"Updated Checkpoint '{name}' (Seq: {seq})")

            await db.commit()

        except Exception as e:
            await db.rollback()
            logger.error(f"Failure during checkpoints ingestion for {item['file']}: {e}")

    logger.info("Checkpoints ingestion completed.")


async def main():
    async with SessionLocal() as db:
        await seed_checkpoints(db)
    await engine.dispose()


if __name__ == "__main__":
    asyncio.run(main())
