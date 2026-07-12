from datetime import date
from sqlalchemy import select
from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.core.enums import VehicleStatus, DriverStatus, TripStatus
from app.modules.vehicles.models import Vehicle
from app.modules.drivers.models import Driver
from app.modules.trips.models import Trip
from app.modules.trips.schemas import TripCreate, TripCompleteInput

class DispatchEngine:
    @staticmethod
    def process_dispatch(db: Session, trip_in: TripCreate) -> Trip:
        # Row-level pessimistic locking to prevent race condition multi-booking
        vehicle = db.execute(select(Vehicle).where(Vehicle.id == trip_in.vehicle_id).with_for_update()).scalars().first()
        driver = db.execute(select(Driver).where(Driver.id == trip_in.driver_id).with_for_update()).scalars().first()

        if not vehicle or not driver:
            raise HTTPException(status_code=status.HTTP_444_NOT_FOUND, detail="Assigned Vehicle or Driver profile not found.")

        if trip_in.cargo_weight > vehicle.max_capacity:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Cargo weight exceeds maximum capacity limits.")

        if driver.status == DriverStatus.SUSPENDED or driver.license_expiry < date.today():
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Driver compliance credentials invalid or suspended.")

        if vehicle.status != VehicleStatus.AVAILABLE or driver.status != DriverStatus.AVAILABLE:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Target assets are currently un-schedulable.")

        vehicle.status = VehicleStatus.ON_TRIP
        driver.status = DriverStatus.ON_TRIP

        db_trip = Trip(**trip_in.model_dump())
        db_trip.status = TripStatus.DISPATCHED
        db.add(db_trip)
        db.commit()
        db.refresh(db_trip)
        return db_trip

    @staticmethod
    def complete_trip(db: Session, trip_id: int, complete_in: TripCompleteInput) -> Trip:
        """FIXED GAP: Finalizes trip execution lifecycle, updates odometer, logs revenue, and frees resources."""
        trip = db.get(Trip, trip_id)
        if not trip or trip.status != TripStatus.DISPATCHED:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No active dispatched trip matching this ID found.")

        vehicle = db.execute(select(Vehicle).where(Vehicle.id == trip.vehicle_id).with_for_update()).scalars().first()
        driver = db.execute(select(Driver).where(Driver.id == trip.driver_id).with_for_update()).scalars().first()

        if vehicle:
            vehicle.status = VehicleStatus.AVAILABLE
            vehicle.odometer += int(trip.planned_distance)  # Automated odometer incrementation accumulation loop
        if driver:
            driver.status = DriverStatus.AVAILABLE

        trip.revenue = complete_in.revenue
        trip.status = TripStatus.COMPLETED
        db.commit()
        db.refresh(trip)
        return trip

    @staticmethod
    def cancel_trip(db: Session, trip_id: int) -> Trip:
        """FIXED GAP: Rolls back assets back into available pools without applying mileage penalty variables."""
        trip = db.get(Trip, trip_id)
        if not trip or trip.status != TripStatus.DISPATCHED:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Only actively active dispatched trips can be canceled.")

        vehicle = db.execute(select(Vehicle).where(Vehicle.id == trip.vehicle_id).with_for_update()).scalars().first()
        driver = db.execute(select(Driver).where(Driver.id == trip.driver_id).with_for_update()).scalars().first()

        if vehicle:
            vehicle.status = VehicleStatus.AVAILABLE
        if driver:
            driver.status = DriverStatus.AVAILABLE

        trip.status = TripStatus.CANCELLED
        db.commit()
        db.refresh(trip)
        return trip
