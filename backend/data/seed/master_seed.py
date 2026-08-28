import sys
import asyncio
from os.path import abspath, dirname

# Ensure backend root directory is added to Python path for import resolution
sys.path.insert(0, dirname(dirname(dirname(abspath(__file__)))))

from app.core.database import SessionLocal, engine
from app.core.logging import logger
from data.seed.seed_routes import seed_routes
from data.seed.seed_checkpoints import seed_checkpoints
from data.seed.seed_facilities import seed_facilities
from data.seed.seed_emergency import seed_emergency
from data.seed.seed_palkhi import seed_palkhi

async def run_master_seed() -> None:
    """Orchestrates database ingestion steps in correct dependency sequence."""
    logger.info("==================================================")
    logger.info("STARTING WARKARI PUBLIC DATASET MASTER SEED PIPELINE...")
    logger.info("==================================================")

    async with SessionLocal() as db:
        # Step 1: Seed Routes and geometries
        await seed_routes(db)
        
        # Step 2: Seed Route Checkpoints (requires route records)
        await seed_checkpoints(db)
        
        # Step 3: Seed Medical/Water/Toilet Facilities (independent)
        await seed_facilities(db)
        
        # Step 4: Seed Emergency Contacts
        await seed_emergency(db)
        
        # Step 5: Seed Palkhis (telemetry tracking)
        await seed_palkhi(db)

    logger.info("==================================================")
    logger.info("MASTER SEED PIPELINE EXECUTION COMPLETED.")
    logger.info("==================================================")

if __name__ == "__main__":
    asyncio.run(run_master_seed())
