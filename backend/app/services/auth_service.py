from app.core.config import settings
from app.core.security import create_access_token, hash_password, verify_password
from app.db.models.user import User
from app.repositories.user_repository import UserRepository
from datetime import datetime, timedelta, timezone
from jose import JWTError, jwt


class AuthService:
    def __init__(self, user_repository: UserRepository) -> None:
        self.user_repository = user_repository

    def register_user(
            self,
            email: str, 
            password: str,
            mfa_method: str = "password",        
    ) -> User:
        existing_user = self.user_repository.get_by_email(email)

        if existing_user:
            raise ValueError("User with this email already exists")

        if mfa_method not in {"password", "camera", "camera_voice"}:
            raise ValueError("Invalid MFA method")

        password_hash = hash_password(password)

        return self.user_repository.create(
            email=email, 
            password_hash=password_hash,
            mfa_method=mfa_method,
        )    
    
    def login_user(self, email: str, password: str) -> dict:
        user = self.user_repository.get_by_email(email)
        
        if not user:
            raise ValueError("Invalid email or password")  
        
        if not verify_password(password, user.password_hash):
            raise ValueError("Invalid email or password")
        
        if user.mfa_method == "password":
            return {
                "access_token": create_access_token(subject=user.id),
                "requires_biometric_verification": False,
                "mfa_method": user.mfa_method,
                "biometric_challenge_token": None,
            }
        
        return {
            "access_token": None,
            "requires_biometric_verification": True,
            "mfa_method": user.mfa_method,
            "biometric_challenge_token": self.create_biometric_challenge_token(
                user_id=user.id,
                mfa_method=user.mfa_method,
            ),
        }
    
    def verify_biometric_challenge(
            self,
            challenge_token: str,
            camera_verified: bool,
            voice_verified: bool,
    ) -> dict:
        try:
            payload = jwt.decode(
                challenge_token,
                settings.secret_key,
                algorithms=[settings.algorithm],
            )
        except JWTError as exc:
            raise ValueError("Invalid biometric challenge token") from exc
        
        if payload.get("purpose") != "biometric_mfa":
            raise ValueError("Invalid biometric challenge token")
        
        user_id = payload.get("sub")
        mfa_method = payload.get("mfa_method")

        if not user_id:
            raise ValueError("Invalid biometric challenge token")
        
        if mfa_method == "camera" and not camera_verified:
            raise ValueError("Camera verification is required")
        
        if mfa_method == "camera_voice" and (
            not camera_verified or not voice_verified
        ):
            raise ValueError("Camera and voice verification are required")
        
        return {
            "access_token": create_access_token(subject=user_id),
            "requires_biometric_verification": False,
            "mfa_method": mfa_method,
            "biometric_challenge_token": None,
        }
    
    def create_biometric_challenge_token(
            self,
            user_id: int,
            mfa_method: str,
    ) -> str:
        expire = datetime.now(timezone.utc) + timedelta(minutes=5)

        payload = {
            "sub":str(user_id),
            "exp": expire,
            "purpose": "biometric_mfa",
            "mfa_method": mfa_method,
        }

        return jwt.encode(
            payload,
            settings.secret_key,
            algorithm=settings.algorithm,
        )