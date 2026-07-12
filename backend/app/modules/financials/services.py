from sqlalchemy.orm import Session
from app.modules.vehicles.crud import VehicleCRUD
from app.modules.financials.crud import FinancialsCRUD
from app.modules.financials.models import FuelLog, Expense
from app.modules.financials.schemas import FuelLogCreate, ExpenseCreate, DashboardKPIResponse, VehicleROIResponse

class FiscalAnalyticsService:
    @staticmethod
    def log_fuel(db: Session, fuel_in: FuelLogCreate) -> FuelLog:
        db_fuel = FuelLog(**fuel_in.model_dump())
        # Call the dedicated CRUD module instead of db.add() inline
        return FinancialsCRUD.create_fuel_log(db, db_fuel)

    @staticmethod
    def log_expense(db: Session, expense_in: ExpenseCreate) -> Expense:
        db_expense = Expense(**expense_in.model_dump())
        return FinancialsCRUD.create_expense(db, db_expense)

    @staticmethod
    def compile_dashboard_kpis(db: Session) -> DashboardKPIResponse:
        # Wired directly to our new CRUD calculations
        active_trips = FinancialsCRUD.get_active_trips_count(db)
        total_vehicles = FinancialsCRUD.get_total_vehicles_count(db)
        total_maint = FinancialsCRUD.get_total_maintenance_costs(db)
        total_fuel = FinancialsCRUD.get_total_fuel_costs(db)
        
        utilization = (active_trips / total_vehicles * 100.0) if total_vehicles > 0 else 0.0
        
        return DashboardKPIResponse(
            active_trips_count=active_trips,
            total_fleet_vehicles=total_vehicles,
            fleet_utilization_percentage=round(utilization, 2),
            total_maintenance_costs=total_maint,
            total_fuel_costs=total_fuel
        )

    @staticmethod
    def calculate_fleet_roi_metrics(db: Session) -> list[VehicleROIResponse]:
        vehicles = VehicleCRUD.get_all(db)
        roi_report = []
        
        for vehicle in vehicles:
            # Wired to our new 3-in-1 tuple lookup function
            revenue, maint_cost, fuel_cost = FinancialsCRUD.get_vehicle_financial_totals(db, vehicle.id)
            
            net_profit = revenue - (maint_cost + fuel_cost)
            roi_percentage = (net_profit / vehicle.acquisition_cost * 100.0) if vehicle.acquisition_cost > 0 else 0.0
            
            roi_report.append(
                VehicleROIResponse(
                    vehicle_id=vehicle.id,
                    registration_number=vehicle.registration_number,
                    revenue=round(revenue, 2),
                    maintenance_cost=round(maint_cost, 2),
                    fuel_cost=round(fuel_cost, 2),
                    acquisition_cost=round(float(vehicle.acquisition_cost), 2),
                    roi_percentage=round(roi_percentage, 2)
                )
            )
        return roi_report
