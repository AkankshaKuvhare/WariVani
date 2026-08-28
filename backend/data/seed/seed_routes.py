import os
import json
import asyncio
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from os.path import abspath, dirname, join, exists

from app.core.database import SessionLocal, engine
from app.core.logging import logger
from app.models.route import Route, RouteGeometry

CURRENT_DIR = dirname(abspath(__file__)) if "__file__" in locals() else "."
ROUTES_DIR = join(dirname(CURRENT_DIR), "routes")


async def seed_routes(db: AsyncSession) -> None:
    """Ingests GeoJSON route geometries and populates routes and route_geometries tables."""
    logger.info("Starting ingestion of GeoJSON routes...")

    route_files = [
        {"file": "dnyaneshwar_route.geojson", "saint": "Sant Dnyaneshwar Maharaj"},
        {"file": "tukaram_route.geojson", "saint": "Sant Tukaram Maharaj"},
    ]

    for item in route_files:
        filepath = os.path.join(ROUTES_DIR, item["file"])
        if not os.path.exists(filepath):
            logger.error(f"GeoJSON route file not found at {filepath}, skipping.")
            continue

        try:
            with open(filepath, "r", encoding="utf-8") as f:
                geojson_data = json.load(f)

            properties = geojson_data.get("properties", {})
            geometry = geojson_data.get("geometry", {})
            name = properties.get("name")
            geom_type = geometry.get("type")
            coordinates = geometry.get("coordinates")

            if not name or geom_type != "LineString" or not coordinates:
                logger.error(f"Invalid GeoJSON schema in {item['file']}, skipping.")
                continue

            # Check if Route already exists
            q = await db.execute(select(Route).filter(Route.name == name))
            db_route = q.scalars().first()

            if not db_route:
                db_route = Route(name=name, description=f"Official wari route path for {item['saint']}")
                db.add(db_route)
                await db.flush()
                logger.info(f"Created Route record: {name} (ID: {db_route.id})")
            else:
                logger.info(f"Route already exists: {name} (ID: {db_route.id}), skipping.")

            # Store GeoJSON as text (no PostGIS required)
            path_geojson = json.dumps({"type": "LineString", "coordinates": coordinates})

            q_geom = await db.execute(select(RouteGeometry).filter(RouteGeometry.route_id == db_route.id))
            db_geom = q_geom.scalars().first()

            if not db_geom:
                db_geom = RouteGeometry(route_id=db_route.id, path_geojson=path_geojson)
                db.add(db_geom)
                logger.info(f"Ingested path GeoJSON for route ID: {db_route.id}")
            else:
                db_geom.path_geojson = path_geojson
                db.add(db_geom)
                logger.info(f"Updated path GeoJSON for route ID: {db_route.id}")

            await db.commit()

        except Exception as e:
            await db.rollback()
            logger.error(f"Failure during route ingestion for {item['file']}: {e}")

    logger.info("GeoJSON routes ingestion completed.")


async def main():
    async with SessionLocal() as db:
        await seed_routes(db)
    await engine.dispose()


if __name__ == "__main__":
    asyncio.run(main())
