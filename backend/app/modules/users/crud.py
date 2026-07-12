from sqlalchemy import select
from sqlalchemy.orm import Session
from app.modules.users.models import User
from app.modules.users.schemas import UserCreate
from app.core.security import hash_password

class UserCRUD:
    @staticmethod
    def get_by_id(db: Session, user_id: int) -> User | None:
        return db.get(User, user_id)

    @staticmethod
    def get_by_email(db: Session, email: str) -> User | None:
        statement = select(User).where(User.email == email)
        return db.execute(statement).scalars().first()

    @staticmethod
    def create(db: Session, user_in: UserCreate) -> User:
        db_user = User(
            email=user_in.email,
            password_hash=hash_password(user_in.password),
            role=user_in.role
        )
        db.add(db_user)
        db.commit()
        db.refresh(db_user)
        return db_user
