import time
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, Response, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
try:
    import redis.asyncio as aioredis
    REDIS_AVAILABLE = True
except ImportError:
    aioredis = None
    REDIS_AVAILABLE = False

from app.core.config import settings
from app.core.logging import logger
from app.core.database import check_db_connection

# Metadata tags for Swagger API categories
tags_metadata = [
    {
        "name": "Health",
        "description": "System readiness, database, and Redis cache health diagnostics.",
    },
    {
        "name": "Palkhi",
        "description": "Live GPS tracking and movement state telemetry of active pilgrim Palkhis.",
    },
    {
        "name": "Routes",
        "description": "Geospatial path coordinates, halts, and milestone checkpoints of the Wari route.",
    },
    {
        "name": "Facilities",
        "description": "Geographical registry of nearby medical clinics, police booths, helper booths, and water camps.",
    },
    {
        "name": "Missing Persons",
        "description": "Missing pilgrim report registration, Search and Rescue ticket query API.",
    },
]

async def check_redis_connection() -> bool:
    """Async check to verify Redis cache server connectivity."""
    if not REDIS_AVAILABLE or aioredis is None:
        logger.warning("Redis package not installed — skipping Redis health check.")
        return False
    try:
        client = aioredis.Redis(
            host=settings.REDIS_HOST,
            port=settings.REDIS_PORT,
            socket_timeout=2.0
        )
        await client.ping()
        await client.close()
        logger.info("Successfully established connection to Redis.")
        return True
    except Exception as e:
        logger.warning(f"Redis not reachable (non-fatal): {e}")
        return False

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifecycle event handler for FastAPI startup and shutdown hooks."""
    logger.info("========================================")
    logger.info("Starting WariVaani API Gateway Gateway...")
    
    # Ping database and redis connectivity
    db_healthy = await check_db_connection()
    redis_healthy = await check_redis_connection()
    
    if db_healthy:
        logger.info("PostgreSQL + PostGIS connection NOMINAL.")
    else:
        logger.warning("PostgreSQL connection failed — check DATABASE_URL configuration.")
    if redis_healthy:
        logger.info("Redis cache connection NOMINAL.")
    else:
        logger.warning("Redis not available — caching disabled (non-fatal, API will continue).")
    logger.info("WariVaani API server successfully booted and ready.")
    logger.info("========================================")
    
    yield
    
    logger.info("========================================")
    logger.info("Shutting down WariVaani API Gateway...")
    logger.info("Graceful shutdown procedures finished.")
    logger.info("========================================")

app = FastAPI(
    title="WariVaani (वारीवाणी) Core Backend Service",
    description="The centralized REST API engine for WariVaani, serving as the single source of truth for the phone agent, Warkari PWA, and control room dashboard.",
    version="1.0.0",
    openapi_tags=tags_metadata,
    lifespan=lifespan
)

# Standard CORS Middleware setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request logger and exception handling middleware
@app.middleware("http")
async def log_requests_middleware(request: Request, call_next):
    start_time = time.time()
    path = request.url.path
    method = request.method
    
    logger.info(f"Incoming Request: {method} {path}")
    
    try:
        response = await call_next(request)
        process_time = (time.time() - start_time) * 1000
        logger.info(
            f"Request finished: {method} {path} - Status {response.status_code} - Processing: {process_time:.2f}ms"
        )
        return response
    except Exception as exc:
        process_time = (time.time() - start_time) * 1000
        logger.error(
            f"Request failed: {method} {path} - Exception: {exc} - Processing: {process_time:.2f}ms",
            exc_info=True
        )
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={"detail": "Internal server gateway error occurred."}
        )

from app.api.v1.routers import api_router

# Mount unified REST API routers
app.include_router(api_router, prefix="/api/v1")

# API v1 health routes
@app.get("/health", tags=["Health"], summary="Verify server availability")
async def health_check():
    """Simple status check proving that the API backend server is running."""
    return {"status": "healthy", "service": "WariVaani Backend"}

@app.get("/health/db", tags=["Health"], summary="Verify PostgreSQL + PostGIS availability")
async def health_check_db():
    """Validates real-time query path execution connectivity to PostgreSQL + PostGIS database."""
    db_healthy = await check_db_connection()
    if db_healthy:
        return {"status": "healthy", "database": "PostgreSQL + PostGIS connection operational"}
    return JSONResponse(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        content={"status": "unhealthy", "database": "Connection offline"}
    )

@app.get("/health/redis", tags=["Health"], summary="Verify Redis availability")
async def health_check_redis():
    """Validates real-time connection query path to the Redis cache cluster."""
    redis_healthy = await check_redis_connection()
    if redis_healthy:
        return {"status": "healthy", "redis": "Redis server connection operational"}
    return JSONResponse(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        content={"status": "unhealthy", "redis": "Connection offline"}
    )
