from pydantic import BaseModel, Field
from app.core.enums import VehicleStatus

class VehicleBase(BaseModel):
    registration_number: str = Field(..., max_length=50)
    name: str = Field(..., max_length=100)
    type: str = Field(..., max_length=50)
    max_capacity: float = Field(..., gt=0, description="Maximum cargo weight capacity in kilograms")
    odometer: int = Field(..., ge=0, description="Current mileage reading")
    acquisition_cost: float = Field(..., gt=0, description="Asset purchasing cost for ROI logic")
    status: VehicleStatus = VehicleStatus.AVAILABLE

class VehicleCreate(VehicleBase):
    pass

class VehicleUpdate(BaseModel):
    name: str | None = Field(None, max_length=100)
    odometer: int | None = Field(None, ge=0)
    status: VehicleStatus | None = None

class VehicleResponse(VehicleBase):
    id: int

    class Config:
        from_attributes = True
