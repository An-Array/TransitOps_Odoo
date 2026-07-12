from fastapi import APIRouter, Depends, Response, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.modules.auth.schemas import LoginRequest, TokenResponse
from app.modules.auth.services import AuthService

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/login", response_model=TokenResponse)
def login(
    response: Response,
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    """Verifies user credentials and drops an auth session token into an HttpOnly cookie."""
    # Maps OAuth2PasswordRequestForm's 'username' field directly to email criteria
    user = AuthService.authenticate(db, form_data.username, form_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password configuration.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    session_token = AuthService.issue_session_token(user)
    
    # Store token inside the cookie matching your auth_token dependency identifier
    response.set_cookie(
        key="auth_token",
        value=session_token,
        httponly=True,
        samesite="lax",
        secure=True,  # Flip to True on production architectures supporting HTTPS/TLS
    )
    
    return {"message": "Successfully authenticated.", "role": user.role.value}

@router.post("/logout")
def logout(response: Response):
    """Clears the session cookie context from the incoming browser environment."""
    response.delete_cookie(key="auth_token")
    return {"message": "Session tracking parameters terminated cleanly."}
