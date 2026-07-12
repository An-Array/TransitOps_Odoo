from datetime import date
from pydantic import BaseModel, Field, ConfigDict
from app.core.enums import ExpenseType

class FuelLogCreate(BaseModel):
    vehicle_id: int
    liters: float = Field(..., gt=0)
    cost: float = Field(..., gt=0)
    date: date

class FuelLogResponse(FuelLogCreate):
    id: int
    class Config:
        from_attributes = True

class ExpenseCreate(BaseModel):
    vehicle_id: int | None = None
    type: ExpenseType
    cost: float = Field(..., gt=0)
    date: date
    description: str | None = Field(None, max_length=255)

class ExpenseResponse(ExpenseCreate):
    id: int
    class Config:
        from_attributes = True

class DashboardKPIResponse(BaseModel):
    active_trips_count: int
    total_fleet_vehicles: int
    fleet_utilization_percentage: float
    total_maintenance_costs: float
    total_fuel_costs: float

class VehicleROIResponse(BaseModel):
    vehicle_id: int
    registration_number: str
    revenue: float
    maintenance_cost: float
    fuel_cost: float
    acquisition_cost: float
    roi_percentage: float
