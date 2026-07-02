from typing import Literal
from pydantic import BaseModel, EmailStr, Field


MfaMethod = Literal["password", "camera", "camera_voice"]

class UserRegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6, max_length=100)
    mfa_method: MfaMethod = "password"

class UserLoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6, max_length=100)

class BiometricVerifyRequest(BaseModel):
    challenge_token: str
    camera_verified: bool = False
    voice_verifiied: bool = False    

class TokenResponse(BaseModel):
    access_token: str | None = None
    token_type: str = "bearer"
    requires_biometric_verification: bool = False
    mfa_method: MfaMethod = "password"
    biometric_challenge_token: str | None = None