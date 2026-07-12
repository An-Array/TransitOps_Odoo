from datetime import date
from pydantic import BaseModel, Field
from app.core.enums import DriverStatus

class DriverBase(BaseModel):
    name: str = Field(..., max_length=100)
    license_num: str = Field(..., max_length=50)
    license_category: str = Field(..., max_length=20)
    license_expiry: date
    contact: str = Field(..., max_length=50)
    safety_score: float = Field(100.0, ge=0.0, le=100.0)
    status: DriverStatus = DriverStatus.AVAILABLE

class DriverCreate(DriverBase):
    pass

class DriverUpdate(BaseModel):
    contact: str | None = Field(None, max_length=50)
    safety_score: float | None = Field(None, ge=0.0, le=100.0)
    status: DriverStatus | None = None

class DriverResponse(DriverBase):
    id: int

    class Config:
        from_attributes = True
