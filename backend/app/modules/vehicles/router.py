from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.enums import UserRole
from app.core.dependencies import require_role
from app.modules.vehicles.schemas import VehicleCreate, VehicleUpdate, VehicleResponse
from app.modules.vehicles.crud import VehicleCRUD

# Prefix /vehicles will be dynamically attached by the central api_router
router = APIRouter(tags=["Vehicles"])

@router.post("/", response_model=VehicleResponse, status_code=status.HTTP_201_CREATED)
def add_vehicle(
    vehicle_in: VehicleCreate, 
    db: Session = Depends(get_db),
    current_user = Depends(require_role(UserRole.FLEET_MANAGER))
):
    if VehicleCRUD.get_by_reg_num(db, vehicle_in.registration_number):
        raise HTTPException(status_code=400, detail="Registration number must be unique.")
    return VehicleCRUD.create(db, vehicle_in)

@router.get("/", response_model=list[VehicleResponse])
def list_vehicles(
    db: Session = Depends(get_db),
    current_user = Depends(require_role(UserRole.FLEET_MANAGER, UserRole.DISPATCHER))
):
    return VehicleCRUD.get_all(db)

# ... (Keep existing GET and POST configurations intact)

@router.put("/{id}", response_model=VehicleResponse)
def update_vehicle_registry(
    id: int, vehicle_in: VehicleUpdate, db: Session = Depends(get_db),
    current_user = Depends(require_role(UserRole.FLEET_MANAGER))
):
    """FIXED GAP: Changes physical status settings or retires active vehicles."""
    db_vehicle = VehicleCRUD.get_by_id(db, id)
    if not db_vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found.")
    return VehicleCRUD.update(db, db_vehicle, vehicle_in)
