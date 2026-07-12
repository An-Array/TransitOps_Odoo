from datetime import date
from pydantic import BaseModel, Field

class MaintenanceLogBase(BaseModel):
    vehicle_id: int
    description: str = Field(..., max_length=500)
    cost: float = Field(..., ge=0)
    start_date: date
    end_date: date | None = None
    is_closed: bool = False

class MaintenanceLogCreate(MaintenanceLogBase):
    pass

class MaintenanceLogResponse(MaintenanceLogBase):
    id: int

    class Config:
        from_attributes = True
