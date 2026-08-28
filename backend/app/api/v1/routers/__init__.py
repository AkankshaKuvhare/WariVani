from fastapi import APIRouter
from app.api.v1.routers.palkhi import router as palkhi_router
from app.api.v1.routers.route import router as route_router
from app.api.v1.routers.facility import router as facility_router
from app.api.v1.routers.emergency import router as emergency_router
from app.api.v1.routers.missing_person import router as missing_person_router
from app.api.v1.routers.alert import router as alert_router

api_router = APIRouter()

api_router.include_router(palkhi_router)
api_router.include_router(route_router)
api_router.include_router(facility_router)
api_router.include_router(emergency_router)
api_router.include_router(missing_person_router)
api_router.include_router(alert_router)
