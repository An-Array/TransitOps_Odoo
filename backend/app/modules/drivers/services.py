from datetime import date
from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.modules.drivers.crud import DriverCRUD
from app.modules.drivers.models import Driver
from app.modules.drivers.schemas import DriverCreate, DriverUpdate

class DriverService:
    @staticmethod
    def onboard_driver(db: Session, driver_in: DriverCreate) -> Driver:
        """Validates driver credentials before registering them in the system."""
        existing = DriverCRUD.get_by_license(db, driver_in.license_num)
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="This driver license number is already registered."
            )
        return DriverCRUD.create(db, driver_in)

    @staticmethod
    def update_driver_profile(db: Session, driver_id: int, driver_in: DriverUpdate) -> Driver:
        """Handles updating fields and manually changing suspension statuses."""
        db_driver = DriverCRUD.get_by_id(db, driver_id)
        if not db_driver:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, 
                detail="Driver record not found."
            )
            
        update_data = driver_in.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(db_driver, key, value)
            
        db.commit()
        db.refresh(db_driver)
        return db_driver

    @staticmethod
    def verify_driver_eligibility(driver: Driver) -> None:
        """Enforces safety compliance checks before dispatching a trip."""
        if driver.license_expiry < date.today():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Operation rejected: Driver's licence documentation has expired."
            )
        if driver.safety_score < 70.0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Operation rejected: Safety rating too low ({driver.safety_score}%)."
            )
