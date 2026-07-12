from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.enums import UserRole
from app.core.dependencies import require_role, get_current_user
from app.modules.users.models import User as UserModel
from app.modules.users.schemas import UserCreate, UserResponse
from app.modules.users.services import UserService

router = APIRouter(tags=["Users Management Profiles"])

@router.post(
    "/", 
    response_model=UserResponse, 
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_role(UserRole.FLEET_MANAGER))]
)
def create_staff_user(user_in: UserCreate, db: Session = Depends(get_db)):
    """
    Allows Fleet Managers to manually provision isolated staff operational accounts.
    Business validations and hashing rules are handled securely by the user service layer.
    """
    return UserService.provision_staff_account(db, user_in)

@router.get("/me", response_model=UserResponse)
def read_current_user_profile(current_user: UserModel = Depends(get_current_user)):
    """Resolves and returns the authenticated user's active session profile."""
    return current_user
