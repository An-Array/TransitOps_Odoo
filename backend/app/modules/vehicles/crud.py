from sqlalchemy import select
from sqlalchemy.orm import Session
from app.modules.vehicles.models import Vehicle
from app.modules.vehicles.schemas import VehicleCreate, VehicleUpdate

class VehicleCRUD:
    @staticmethod
    def get_by_id(db: Session, vehicle_id: int) -> Vehicle | None:
        return db.get(Vehicle, vehicle_id)

    @staticmethod
    def get_by_reg_num(db: Session, reg_num: str) -> Vehicle | None:
        return db.execute(select(Vehicle).where(Vehicle.registration_number == reg_num)).scalars().first()

    @staticmethod
    def get_all(db: Session) -> list[Vehicle]:
        return list(db.execute(select(Vehicle)).scalars().all())

    @staticmethod
    def create(db: Session, vehicle_in: VehicleCreate) -> Vehicle:
        db_vehicle = Vehicle(**vehicle_in.model_dump())
        db.add(db_vehicle)
        db.commit()
        db.refresh(db_vehicle)
        return db_vehicle

    @staticmethod
    def update(db: Session, db_vehicle: Vehicle, vehicle_in: VehicleUpdate) -> Vehicle:
        update_data = vehicle_in.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(db_vehicle, key, value)
        db.commit()
        db.refresh(db_vehicle)
        return db_vehicle
