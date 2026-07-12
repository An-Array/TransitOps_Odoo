from sqlalchemy import select
from sqlalchemy.orm import Session
from app.modules.drivers.models import Driver
from app.modules.drivers.schemas import DriverCreate, DriverUpdate

class DriverCRUD:
    @staticmethod
    def get_by_id(db: Session, driver_id: int) -> Driver | None:
        return db.get(Driver, driver_id)

    @staticmethod
    def get_by_license(db: Session, license_num: str) -> Driver | None:
        return db.execute(select(Driver).where(Driver.license_num == license_num)).scalars().first()

    @staticmethod
    def get_all(db: Session) -> list[Driver]:
        return list(db.execute(select(Driver)).scalars().all())

    @staticmethod
    def create(db: Session, driver_in: DriverCreate) -> Driver:
        db_driver = Driver(**driver_in.model_dump())
        db.add(db_driver)
        db.commit()
        db.refresh(db_driver)
        return db_driver
