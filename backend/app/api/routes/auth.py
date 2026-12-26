from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.schemas.auth import (
    SignupRequest,
    LoginRequest,
    AuthResponse,
)
from app.services import auth_service


router = APIRouter(prefix="/auth")


@router.post("/signup", response_model=AuthResponse)
def signup(
    data: SignupRequest,
    db: Session = Depends(get_db),
):
    return auth_service.signup(db, data)


@router.post("/login", response_model=AuthResponse)
def login(
    data: LoginRequest,
    db: Session = Depends(get_db),
):
    return auth_service.login(db, data)
