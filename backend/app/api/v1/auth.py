from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.repositories.biometric_credential_repository import (
    BiometricCredentialRepository,
)
from app.repositories.user_repository import UserRepository
from app.schemas.auth import (
    BiometricEnrollRequest,
    BiometricVerifyRequest,
    RegisterResponse,
    TokenResponse,
    UserLoginRequest,
    UserRegisterRequest,
)
from app.services.auth_service import AuthService


router = APIRouter(prefix="/auth", tags=["auth"])


@router.post(
    "/register",
    status_code=status.HTTP_201_CREATED,
    response_model=RegisterResponse,
)
def register(payload: UserRegisterRequest, db: Session = Depends(get_db)):
    auth_service = AuthService(
        UserRepository(db),
        BiometricCredentialRepository(db),
    )

    try:
        user = auth_service.register_user(
            email=payload.email,
            password=payload.password,
            mfa_method=payload.mfa_method,
        )

        requires_enrollment = user.mfa_method in {"camera", "camera_voice"}
        enrollment_token = None

        if requires_enrollment:
            enrollment_token = auth_service.create_biometric_enrollment_token(
                user_id=user.id,
                mfa_method=user.mfa_method,
            )

        return {
            "id": user.id,
            "email": user.email,
            "role": user.role,
            "mfa_method": user.mfa_method,
            "is_active": user.is_active,
            "requires_biometric_enrollment": requires_enrollment,
            "biometric_enrollment_token": enrollment_token,
        }
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )


@router.post("/login", response_model=TokenResponse)
def login(payload: UserLoginRequest, db: Session = Depends(get_db)):
    auth_service = AuthService(
        UserRepository(db),
        BiometricCredentialRepository(db),
    )

    try:
        login_result = auth_service.login_user(payload.email, payload.password)
        return TokenResponse(**login_result)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(exc),
        )


@router.post("/biometric/enroll", response_model=TokenResponse)
def enroll_biometric(
    payload: BiometricEnrollRequest,
    db: Session = Depends(get_db),
):
    auth_service = AuthService(
        UserRepository(db),
        BiometricCredentialRepository(db),
    )

    try:
        enrollment_result = auth_service.enroll_biometric_credentials(
            enrollment_token=payload.enrollment_token,
            face_sample=payload.face_sample,
            voice_sample=payload.voice_sample,
        )

        return TokenResponse(**enrollment_result)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(exc),
        )


@router.post("/biometric/verify", response_model=TokenResponse)
def verify_biometric(
    payload: BiometricVerifyRequest,
    db: Session = Depends(get_db),
):
    auth_service = AuthService(
        UserRepository(db),
        BiometricCredentialRepository(db),
    )

    try:
        verification_result = auth_service.verify_biometric_challenge(
            challenge_token=payload.challenge_token,
            face_sample=payload.face_sample,
            voice_sample=payload.voice_sample,
        )

        return TokenResponse(**verification_result)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(exc),
        )