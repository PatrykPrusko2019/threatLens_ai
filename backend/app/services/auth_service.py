import base64
import binascii
import hashlib
from datetime import datetime, timedelta, timezone

from jose import JWTError, jwt

from app.core.config import settings
from app.core.security import create_access_token, hash_password, verify_password
from app.db.models.user import User
from app.repositories.biometric_credential_repository import (
    BiometricCredentialRepository,
)
from app.repositories.user_repository import UserRepository


FACE_MIN_BYTES = 2_000
VOICE_MIN_BYTES = 1_000
FACE_MIME_PREFIXES = ("data:image/jpeg", "data:image/png", "data:image/webp")
VOICE_MIME_PREFIXES = (
    "data:audio/webm",
    "data:audio/wav",
    "data:audio/mpeg",
    "data:audio/mp4",
    "data:audio/ogg",
)


class AuthService:
    def __init__(
        self,
        user_repository: UserRepository,
        biometric_repository: BiometricCredentialRepository | None = None,
    ) -> None:
        self.user_repository = user_repository
        self.biometric_repository = biometric_repository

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
                "requires_biometric_enrollment": False,
                "mfa_method": user.mfa_method,
                "biometric_challenge_token": None,
                "biometric_enrollment_token": None,
            }

        if (
            self.biometric_repository
            and not self.biometric_repository.has_required_credentials(
                user.id,
                user.mfa_method,
            )
        ):
            return {
                "access_token": None,
                "requires_biometric_verification": False,
                "requires_biometric_enrollment": True,
                "mfa_method": user.mfa_method,
                "biometric_challenge_token": None,
                "biometric_enrollment_token": self.create_biometric_enrollment_token(
                    user_id=user.id,
                    mfa_method=user.mfa_method,
                ),
            }

        return {
            "access_token": None,
            "requires_biometric_verification": True,
            "requires_biometric_enrollment": False,
            "mfa_method": user.mfa_method,
            "biometric_challenge_token": self.create_biometric_challenge_token(
                user_id=user.id,
                mfa_method=user.mfa_method,
            ),
            "biometric_enrollment_token": None,
        }

    def verify_biometric_challenge(
        self,
        challenge_token: str,
        face_sample: str | None,
        voice_sample: str | None,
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

        if mfa_method not in {"camera", "camera_voice"}:
            raise ValueError("Invalid biometric MFA method")

        if (
            self.biometric_repository
            and not self.biometric_repository.has_required_credentials(
                int(user_id),
                mfa_method,
            )
        ):
            raise ValueError("Biometric credentials are not enrolled")

        # MVP verification: the backend requires real captured samples instead of
        # trusting frontend booleans. Later this is where face/voice embeddings
        # and similarity scoring should be plugged in.
        self.validate_data_url_sample(
            sample=face_sample,
            allowed_mime_prefixes=FACE_MIME_PREFIXES,
            min_bytes=FACE_MIN_BYTES,
            label="Face sample",
        )

        if mfa_method == "camera_voice":
            self.validate_data_url_sample(
                sample=voice_sample,
                allowed_mime_prefixes=VOICE_MIME_PREFIXES,
                min_bytes=VOICE_MIN_BYTES,
                label="Voice sample",
            )

        return {
            "access_token": create_access_token(subject=user_id),
            "requires_biometric_verification": False,
            "requires_biometric_enrollment": False,
            "mfa_method": mfa_method,
            "biometric_challenge_token": None,
            "biometric_enrollment_token": None,
        }

    def enroll_biometric_credentials(
        self,
        enrollment_token: str,
        face_sample: str | None,
        voice_sample: str | None,
    ) -> dict:
        if not self.biometric_repository:
            raise ValueError("Biometric repository is not configured")

        try:
            payload = jwt.decode(
                enrollment_token,
                settings.secret_key,
                algorithms=[settings.algorithm],
            )
        except JWTError as exc:
            raise ValueError("Invalid biometric enrollment token") from exc

        if payload.get("purpose") != "biometric_enrollment":
            raise ValueError("Invalid biometric enrollment token")

        user_id = payload.get("sub")
        mfa_method = payload.get("mfa_method")

        if not user_id:
            raise ValueError("Invalid biometric enrollment token")

        if mfa_method not in {"camera", "camera_voice"}:
            raise ValueError("Invalid biometric enrollment method")

        face_bytes = self.validate_data_url_sample(
            sample=face_sample,
            allowed_mime_prefixes=FACE_MIME_PREFIXES,
            min_bytes=FACE_MIN_BYTES,
            label="Face sample",
        )

        self.biometric_repository.create(
            user_id=int(user_id),
            credential_type="face",
            sample_hash=self.hash_sample_bytes(face_bytes),
            sample_preview=face_sample[:500] if face_sample else None,
        )

        if mfa_method == "camera_voice":
            voice_bytes = self.validate_data_url_sample(
                sample=voice_sample,
                allowed_mime_prefixes=VOICE_MIME_PREFIXES,
                min_bytes=VOICE_MIN_BYTES,
                label="Voice sample",
            )

            self.biometric_repository.create(
                user_id=int(user_id),
                credential_type="voice",
                sample_hash=self.hash_sample_bytes(voice_bytes),
                sample_preview=None,
            )

        return {
            "access_token": create_access_token(subject=user_id),
            "requires_biometric_verification": False,
            "requires_biometric_enrollment": False,
            "mfa_method": mfa_method,
            "biometric_challenge_token": None,
            "biometric_enrollment_token": None,
        }

    def create_biometric_challenge_token(
        self,
        user_id: int,
        mfa_method: str,
    ) -> str:
        expire = datetime.now(timezone.utc) + timedelta(minutes=5)

        payload = {
            "sub": str(user_id),
            "exp": expire,
            "purpose": "biometric_mfa",
            "mfa_method": mfa_method,
        }

        return jwt.encode(
            payload,
            settings.secret_key,
            algorithm=settings.algorithm,
        )

    def create_biometric_enrollment_token(
        self,
        user_id: int,
        mfa_method: str,
    ) -> str:
        expire = datetime.now(timezone.utc) + timedelta(minutes=10)

        payload = {
            "sub": str(user_id),
            "exp": expire,
            "purpose": "biometric_enrollment",
            "mfa_method": mfa_method,
        }

        return jwt.encode(
            payload,
            settings.secret_key,
            algorithm=settings.algorithm,
        )

    @staticmethod
    def validate_data_url_sample(
        sample: str | None,
        allowed_mime_prefixes: tuple[str, ...],
        min_bytes: int,
        label: str,
    ) -> bytes:
        if not sample or not sample.strip():
            raise ValueError(f"{label} is required")

        cleaned_sample = sample.strip()

        if "," not in cleaned_sample:
            raise ValueError(f"{label} must be a base64 data URL")

        header, encoded_payload = cleaned_sample.split(",", 1)
        header = header.lower()

        if not header.startswith("data:") or ";base64" not in header:
            raise ValueError(f"{label} must be a base64 data URL")

        if not any(header.startswith(prefix) for prefix in allowed_mime_prefixes):
            raise ValueError(f"{label} has unsupported media type")

        try:
            decoded = base64.b64decode(encoded_payload, validate=True)
        except (binascii.Error, ValueError) as exc:
            raise ValueError(f"{label} is not valid base64 data") from exc

        if len(decoded) < min_bytes:
            raise ValueError(f"{label} is too small or empty")

        return decoded

    @staticmethod
    def hash_sample_bytes(sample_bytes: bytes) -> str:
        return hashlib.sha256(sample_bytes).hexdigest()