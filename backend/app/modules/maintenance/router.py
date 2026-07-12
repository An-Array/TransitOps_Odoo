from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.enums import UserRole
from app.core.dependencies import require_role
from app.modules.maintenance.schemas import MaintenanceLogCreate, MaintenanceLogResponse
from app.modules.maintenance.services import MaintenanceService, MaintenanceLog

router = APIRouter(tags=["Maintenance Upkeep"])

@router.get("/", response_model=list[MaintenanceLogResponse])
def get_maintenance_logs(
    db: Session = Depends(get_db),
    current_user = Depends(require_role(UserRole.FLEET_MANAGER))):
    # Fetch all logs, or filter by is_closed=False if you only want active ones
    return db.query(MaintenanceLog).filter(MaintenanceLog.is_closed == False).all()

@router.post("/", response_model=MaintenanceLogResponse, status_code=status.HTTP_201_CREATED)
def book_maintenance(
    log_in: MaintenanceLogCreate,
    db: Session = Depends(get_db),
    current_user = Depends(require_role(UserRole.FLEET_MANAGER))
):
    """Provisions a shop repair work-order and flags vehicle states out of operational pools."""
    return MaintenanceService.open_log(db, log_in)

@router.put("/{id}/close", response_model=MaintenanceLogResponse)
def terminate_maintenance(
    id: int,
    db: Session = Depends(get_db),
    current_user = Depends(require_role(UserRole.FLEET_MANAGER))
):
    """Closes shop service records and marks vehicle inventory assets back as available for trips."""
    return MaintenanceService.close_log(db, id)
