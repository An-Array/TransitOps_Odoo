from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.enums import UserRole
from app.core.dependencies import require_role
from app.modules.drivers.schemas import DriverUpdate,  DriverCreate, DriverResponse
from app.modules.drivers.crud import DriverCRUD

router = APIRouter(tags=["Drivers"])

@router.post("/", response_model=DriverResponse, status_code=status.HTTP_201_CREATED)
def register_driver(
    driver_in: DriverCreate, 
    db: Session = Depends(get_db),
    current_user = Depends(require_role(UserRole.SAFETY_OFFICER, UserRole.FLEET_MANAGER))
):
    if DriverCRUD.get_by_license(db, driver_in.license_num):
        raise HTTPException(status_code=400, detail="License number already registered.")
    return DriverCRUD.create(db, driver_in)

@router.get("/", response_model=list[DriverResponse])
def list_drivers(
    db: Session = Depends(get_db),
    current_user = Depends(require_role(UserRole.SAFETY_OFFICER, UserRole.DISPATCHER))
):
    return DriverCRUD.get_all(db)



@router.put("/{id}", response_model=DriverResponse)
def update_driver_compliance_profile(
    id: int, driver_in: DriverUpdate, db: Session = Depends(get_db),
    current_user = Depends(require_role(UserRole.SAFETY_OFFICER, UserRole.FLEET_MANAGER))
):
    """FIXED GAP: Allows Safety Officers to manually suspend drivers or update fields."""
    db_driver = DriverCRUD.get_by_id(db, id)
    if not db_driver:
        raise HTTPException(status_code=404, detail="Driver record not found.")
        
    update_data = driver_in.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_driver, key, value)
        
    db.commit()
    db.refresh(db_driver)
    return db_driver
