from fastapi import Depends, HTTPException, status, Cookie
from sqlalchemy.orm import Session
from .database import get_db
from . import security
from .enums import UserRole
from app.modules.users.models import User as UserModel


CREDENTIALS_EXCEPTION = HTTPException(
  status_code=status.HTTP_401_UNAUTHORIZED,
  detail="Could not validate authentication credentials.",
  headers={"WWW-Authenticate":"Bearer"},
)

def get_current_user(
    token: str | None = Cookie(None, alias="auth_token"),
    db: Session = Depends(get_db)
) -> UserModel:
  
  if not token:
    raise CREDENTIALS_EXCEPTION
  
  payload = security.verify_access_token(token)
  if not payload:
    raise CREDENTIALS_EXCEPTION
  
  user_id = payload.get("user_id")
  if not user_id:
    raise CREDENTIALS_EXCEPTION
  
  user = db.get(UserModel, user_id) # <<<=====
  if not user:
    raise CREDENTIALS_EXCEPTION
  
  return user

def require_role(*allowed_roles):
  def role_checker(current_user = Depends(get_current_user)):
    if current_user.role not in allowed_roles:
      raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access Denied")
    return current_user
  return role_checker

# manager_required = require_role(UserRole.MANAGER)