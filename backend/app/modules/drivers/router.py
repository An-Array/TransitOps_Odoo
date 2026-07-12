from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.enums import UserRole
from app.core.dependencies import require_role  
from app.modules.drivers.schemas import DriverUpdate, DriverCreate, DriverResponse
from app.modules.drivers.crud import DriverCRUD
from app.modules.drivers.services import DriverService

router = APIRouter(tags=["Drivers Asset Management"])

@router.post("/", response_model=DriverResponse, status_code=status.HTTP_201_CREATED)
def register_driver(
    driver_in: DriverCreate, 
    db: Session = Depends(get_db),
    current_user = Depends(require_role(UserRole.SAFETY_OFFICER, UserRole.FLEET_MANAGER))
):
    """Routes creation payloads directly through compliance checks inside the service layer."""
    return DriverService.onboard_driver(db, driver_in)

@router.get("/", response_model=list[DriverResponse])
def list_drivers(
    db: Session = Depends(get_db),
    current_user = Depends(require_role(UserRole.SAFETY_OFFICER, UserRole.DISPATCHER, UserRole.FLEET_MANAGER))
):
    """Direct lookup bypass to the CRUD layer for standard list queries."""
    return DriverCRUD.get_all(db)

@router.put("/{id}", response_model=DriverResponse)
def update_driver_compliance_profile(
    id: int, 
    driver_in: DriverUpdate, 
    db: Session = Depends(get_db),
    current_user = Depends(require_role(UserRole.SAFETY_OFFICER, UserRole.FLEET_MANAGER))
):
    """Routes updates through the service layer to manage suspensions uniformly."""
    return DriverService.update_driver_profile(db, id, driver_in)
