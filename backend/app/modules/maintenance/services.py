from datetime import date
from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.core.enums import VehicleStatus
from app.modules.vehicles.crud import VehicleCRUD
from app.modules.maintenance.crud import MaintenanceCRUD
from app.modules.maintenance.models import MaintenanceLog
from app.modules.maintenance.schemas import MaintenanceLogCreate

class MaintenanceService:
    @staticmethod
    def open_log(db: Session, log_in: MaintenanceLogCreate) -> MaintenanceLog:
        vehicle = VehicleCRUD.get_by_id(db, log_in.vehicle_id)
        if not vehicle:
            raise HTTPException(status_code=status.HTTP_444_NOT_FOUND, detail="Vehicle not found.")
        
        vehicle.status = VehicleStatus.IN_SHOP
        
        db_log = MaintenanceLog(
            vehicle_id=log_in.vehicle_id,
            description=log_in.description,
            cost=log_in.cost,
            start_date=log_in.start_date,
            end_date=log_in.end_date,
            is_closed=False
        )
        return MaintenanceCRUD.create(db, db_log)

    @staticmethod
    def close_log(db: Session, log_id: int) -> MaintenanceLog:
        # Wired to use CRUD instead of db.get directly
        db_log = MaintenanceCRUD.get_by_id(db, log_id)
        if not db_log:
            raise HTTPException(status_code=status.HTTP_444_NOT_FOUND, detail="Maintenance log not found.")
        
        if db_log.is_closed:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Log already closed.")
            
        vehicle = VehicleCRUD.get_by_id(db, db_log.vehicle_id)
        if vehicle:
            vehicle.status = VehicleStatus.AVAILABLE
            
        db_log.is_closed = True
        if not db_log.end_date:
            db_log.end_date = date.today()
            
        return db_log
