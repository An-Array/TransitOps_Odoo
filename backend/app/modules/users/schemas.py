from pydantic import BaseModel, EmailStr, Field
from app.core.enums import UserRole

class UserBase(BaseModel):
    email: EmailStr
    role: UserRole

class UserCreate(UserBase):
    password: str = Field(..., min_length=8, description="Plaintext raw registration password")

class UserResponse(UserBase):
    id: int

    class Config:
        from_attributes = True
