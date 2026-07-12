from datetime import date
from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.modules.drivers.crud import DriverCRUD
from app.modules.drivers.models import Driver
from app.modules.drivers.schemas import DriverCreate

class DriverService:
    @staticmethod
    def onboard_driver(db: Session, driver_in: DriverCreate) -> Driver:
        """Validates critical identification cards before on-boarding a operator."""
        existing = DriverCRUD.get_by_license(db, driver_in.license_num)
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="This driver license number is already registered inside the compliance log profiles."
            )
        return DriverCRUD.create(db, driver_in)

    @staticmethod
    def verify_driver_eligibility(driver: Driver) -> None:
        """Business rule validation evaluating current operator safety scores and expiry criteria."""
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
