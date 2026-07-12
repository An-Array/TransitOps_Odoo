from sqlalchemy import select
from sqlalchemy.orm import Session
from app.modules.maintenance.models import MaintenanceLog

class MaintenanceCRUD:
    @staticmethod
    def get_by_id(db: Session, log_id: int) -> MaintenanceLog | None:
        return db.get(MaintenanceLog, log_id)

    @staticmethod
    def create(db: Session, log: MaintenanceLog) -> MaintenanceLog:
        db.add(log)
        return log

    @staticmethod
    def get_all_by_vehicle(db: Session, vehicle_id: int) -> list[MaintenanceLog]:
        return list(db.execute(
            select(MaintenanceLog).where(MaintenanceLog.vehicle_id == vehicle_id)
        ).scalars().all())
