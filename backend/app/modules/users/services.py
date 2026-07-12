from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.modules.users.crud import UserCRUD
from app.modules.users.models import User
from app.modules.users.schemas import UserCreate

class UserService:
    @staticmethod
    def provision_staff_account(db: Session, user_in: UserCreate) -> User:
        """
        Validates account unique constraints and securely provisions a new 
        staff profile into the system database registry layers.
        """
        # Enforce email unique constraint validation before invoking database writes
        existing_user = UserCRUD.get_by_email(db, user_in.email)
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="A user profile with this email address already exists within the system."
            )
        
        # Delegate clean entity creation persistence straight to the CRUD layer
        return UserCRUD.create(db, user_in)

    @staticmethod
    def fetch_profile_by_id(db: Session, user_id: int) -> User:
        """
        Resolves an active database user entity context or raises a clear 
        404 exception boundary if the record is missing.
        """
        user = UserCRUD.get_by_id(db, user_id)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_444_NOT_FOUND,
                detail="The requested user profile context does not exist."
            )
        return user
