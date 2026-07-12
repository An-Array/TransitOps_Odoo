from fastapi import APIRouter
from app.modules.auth.router import router as auth_router
from app.modules.users.router import router as users_router
from app.modules.vehicles.router import router as vehicles_router
from app.modules.drivers.router import router as drivers_router
from app.modules.trips.router import router as trips_router
from app.modules.maintenance.router import router as maintenance_router
from app.modules.financials.router import router as financials_router

api_router = APIRouter(prefix="/api/v1")

# Global access routes (Auth & Identity Management Profiles)
api_router.include_router(auth_router)
api_router.include_router(users_router, prefix="/users")

# Core asset registries and transactional dispatch lifecycle management
api_router.include_router(vehicles_router, prefix="/vehicles")
api_router.include_router(drivers_router, prefix="/drivers")
api_router.include_router(trips_router, prefix="/trips")

# Maintenance engineering controls and fiscal asset accounting tracking modules
api_router.include_router(maintenance_router, prefix="/maintenance")
api_router.include_router(financials_router, prefix="/financials")
