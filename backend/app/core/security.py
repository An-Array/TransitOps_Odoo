import jwt
from pwdlib import PasswordHash
from datetime import datetime, timedelta, timezone
from .config import settings

password_engine = PasswordHash.recommended()

def hash_password(password: str) -> str:
  return password_engine.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
  return password_engine.verify(plain_password, hashed_password)


# JWT Token Logic
SECRET_KEY = settings.JWT_SECRET
ALGORITHM = settings.ALGORITHM
ACCESS_TOKEN_EXPIRE_MINUTES = settings.ACCESS_TOKEN_EXPIRE_MINUTES

def create_access_token(data: dict, expires_delta: timedelta | None = None):
  to_encode = data.copy()
  if expires_delta:
    expire = datetime.now(timezone.utc) + expires_delta
  else:
    expire = datetime.now(timezone.utc) + timedelta(minutes=15)
  to_encode.update({"exp":expire})
  encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
  return encoded_jwt

def verify_access_token(token: str ) -> dict | None:
  try:
    payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    return payload
  except (jwt.ExpiredSignatureError, jwt.InvalidTokenError):
    return None