from sqlalchemy.orm import Session
from app.core.security import verify_password, create_access_token
from app.modules.users.crud import UserCRUD
from app.modules.users.models import User

class AuthService:
    @staticmethod
    def authenticate(db: Session, email: str, password: str) -> User | None:
        user = UserCRUD.get_by_email(db, email)
        if not user:
            return None
        if not verify_password(password, user.password_hash):
            return None
        return user

    @staticmethod
    def issue_session_token(user: User) -> str:
        # Construct exact payload shape dictated by your custom get_current_user dependency
        token_payload = {"user_id": user.id, "role": user.role.value}
        return create_access_token(data=token_payload)
