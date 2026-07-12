from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.modules.vehicles.crud import VehicleCRUD
from app.modules.vehicles.models import Vehicle
from app.modules.vehicles.schemas import VehicleCreate

class VehicleService:
    @staticmethod
    def register_new_asset(db: Session, vehicle_in: VehicleCreate) -> Vehicle:
        """Validates that a registration plate number is unique before saving the asset."""
        existing = VehicleCRUD.get_by_reg_num(db, vehicle_in.registration_number)
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Registration plate '{vehicle_in.registration_number}' is already registered in the system."
            )
        return VehicleCRUD.create(db, vehicle_in)
