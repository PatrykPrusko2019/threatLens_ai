from sqlalchemy.orm import Session
from app.db.models.biometric_credential import BiometricCredential


class BiometricCredentialRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def create(
            self,
            user_id: int,
            credential_type: str,
            sample_hash: str,
            sample_preview: str | None = None,
    ) -> BiometricCredential:
        credential = BiometricCredential(
            user_id=user_id,
            credential_type=credential_type,
            sample_hash=sample_hash,
            sample_preview=sample_preview,
        )

        self.db.add(credential)
        self.db.commit()
        self.db.refresh(credential)

        return credential

    def get_by_user_and_type(
            self,
            user_id: int,
            credential_type: str,
    ) -> BiometricCredential | None:
        return (
            self.db.query(BiometricCredential)
            .filter(
                BiometricCredential.user_id == user_id,
                BiometricCredential.credential_type == credential_type,
            )
            .first()
        )

    def has_required_credentials(self, user_id: int, mfa_method: str) -> bool:
        face = self.get_by_user_and_type(user_id, "face")

        if mfa_method == "camera":
            return face is not None

        if mfa_method == "camera_voice":
            voice = self.get_by_user_and_type(user_id, "voice")
            return face is not None and voice is not None

        return True    