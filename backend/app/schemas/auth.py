from typing import Literal

from pydantic import BaseModel, EmailStr, Field


MfaMethod = Literal["password", "camera", "camera_voice"]


class UserRegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6, max_length=100)
    mfa_method: MfaMethod = "password"


class RegisterResponse(BaseModel):
    id: int
    email: EmailStr
    role: str
    mfa_method: MfaMethod
    is_active: bool
    requires_biometric_enrollment: bool = False
    biometric_enrollment_token: str | None = None


class UserLoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6, max_length=100)


class BiometricEnrollRequest(BaseModel):
    enrollment_token: str
    face_sample: str | None = None
    voice_sample: str | None = None


class BiometricVerifyRequest(BaseModel):
    challenge_token: str
    face_sample: str | None = None
    voice_sample: str | None = None


class TokenResponse(BaseModel):
    access_token: str | None = None
    token_type: str = "bearer"
    requires_biometric_verification: bool = False
    requires_biometric_enrollment: bool = False
    mfa_method: MfaMethod = "password"
    biometric_challenge_token: str | None = None
    biometric_enrollment_token: str | None = None