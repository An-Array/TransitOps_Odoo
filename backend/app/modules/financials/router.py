from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.enums import UserRole
from app.core.dependencies import require_role  # Fixed potential import crash path
from app.modules.financials.schemas import (
    FuelLogCreate, 
    FuelLogResponse, 
    ExpenseCreate, 
    ExpenseResponse, 
    DashboardKPIResponse, 
    VehicleROIResponse
)
from app.modules.financials.services import FiscalAnalyticsService
from app.modules.financials.crud import FinancialsCRUD

router = APIRouter(tags=["Financials & Dashboard Analytics"])

@router.post("/fuel", response_model=FuelLogResponse, status_code=status.HTTP_201_CREATED)
def submit_fuel_receipt(
    fuel_in: FuelLogCreate,
    db: Session = Depends(get_db),
    current_user = Depends(require_role(UserRole.DISPATCHER, UserRole.FLEET_MANAGER))
):
    """Records fuel purchases to feed operational cost parameters."""
    return FiscalAnalyticsService.log_fuel(db, fuel_in)

@router.post("/expenses", response_model=ExpenseResponse, status_code=status.HTTP_201_CREATED)
def submit_general_expense(
    expense_in: ExpenseCreate,
    db: Session = Depends(get_db),
    current_user = Depends(require_role(UserRole.FINANCIAL_ANALYST, UserRole.FLEET_MANAGER))
):
    """Records generalized line-item ledger costs like tolls and miscellaneous receipts."""
    return FiscalAnalyticsService.log_expense(db, expense_in)

@router.get("/analytics/dashboard", response_model=DashboardKPIResponse)
def read_fleet_dashboard_kpis(
    db: Session = Depends(get_db),
    current_user = Depends(require_role(UserRole.FINANCIAL_ANALYST, UserRole.FLEET_MANAGER, UserRole.DISPATCHER))
):
    """Aggregates active telemetry variables to construct unified dashboard KPI widgets."""
    return FiscalAnalyticsService.compile_dashboard_kpis(db)

@router.get("/analytics/roi", response_model=list[VehicleROIResponse])
def read_vehicle_roi_report(
    db: Session = Depends(get_db),
    current_user = Depends(require_role(UserRole.FINANCIAL_ANALYST, UserRole.FLEET_MANAGER))
):
    """Evaluates granular asset performance records to calculate the mandatory itemized Vehicle ROI parameters."""
    return FiscalAnalyticsService.calculate_fleet_roi_metrics(db)

@router.get("/fuel", response_model=list[FuelLogResponse])
def get_fuel_logs(
    db: Session = Depends(get_db),
    current_user = Depends(require_role(UserRole.FINANCIAL_ANALYST, UserRole.FLEET_MANAGER))
):
    """Retrieves complete historical fuel receipts ordered by date descending."""
    return FinancialsCRUD.get_all_fuel_logs(db)

@router.get("/expenses", response_model=list[ExpenseResponse])
def get_expenses(
    db: Session = Depends(get_db),
    current_user = Depends(require_role(UserRole.FINANCIAL_ANALYST, UserRole.FLEET_MANAGER))
):
    """Retrieves complete historical generalized expense items ordered by date descending."""
    return FinancialsCRUD.get_all_expenses(db)
