from sqlalchemy import select, func
from sqlalchemy.orm import Session
from app.core.enums import TripStatus
from app.modules.vehicles.models import Vehicle
from app.modules.trips.models import Trip
from app.modules.maintenance.models import MaintenanceLog
from app.modules.financials.models import FuelLog, Expense

class FinancialsCRUD:
    @staticmethod
    def create_fuel_log(db: Session, fuel_log: FuelLog) -> FuelLog:
        db.add(fuel_log)
        db.commit()
        db.refresh(fuel_log)
        return fuel_log

    @staticmethod
    def create_expense(db: Session, expense: Expense) -> Expense:
        db.add(expense)
        db.commit()
        db.refresh(expense)
        return expense

    @staticmethod
    def get_all_fuel_logs(db: Session) -> list[FuelLog]:
        """Fetches all fuel logs ordered by date descending."""
        statement = select(FuelLog).order_by(FuelLog.date.desc())
        return list(db.execute(statement).scalars().all())

    @staticmethod
    def get_all_expenses(db: Session) -> list[Expense]:
        """Fetches all general expenses ordered by date descending."""
        statement = select(Expense).order_by(Expense.date.desc())
        return list(db.execute(statement).scalars().all())

    @staticmethod
    def get_active_trips_count(db: Session) -> int:
        return db.execute(select(func.count(Trip.id)).where(Trip.status == TripStatus.DISPATCHED)).scalar() or 0

    @staticmethod
    def get_total_vehicles_count(db: Session) -> int:
        return db.execute(select(func.count(Vehicle.id))).scalar() or 0

    @staticmethod
    def get_total_maintenance_costs(db: Session) -> float:
        return float(db.execute(select(func.sum(MaintenanceLog.cost))).scalar() or 0.0)

    @staticmethod
    def get_total_fuel_costs(db: Session) -> float:
        return float(db.execute(select(func.sum(FuelLog.cost))).scalar() or 0.0)

    @staticmethod
    def get_vehicle_financial_totals(db: Session, vehicle_id: int) -> tuple[float, float, float]:
        revenue = db.execute(select(func.sum(Trip.revenue)).where(Trip.vehicle_id == vehicle_id, Trip.status == TripStatus.COMPLETED)).scalar() or 0.0
        maint = db.execute(select(func.sum(MaintenanceLog.cost)).where(MaintenanceLog.vehicle_id == vehicle_id)).scalar() or 0.0
        fuel = db.execute(select(func.sum(FuelLog.cost)).where(FuelLog.vehicle_id == vehicle_id)).scalar() or 0.0
        return float(revenue), float(maint), float(fuel)
