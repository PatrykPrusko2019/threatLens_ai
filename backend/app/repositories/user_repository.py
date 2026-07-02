from sqlalchemy.orm import Session

from app.db.models.user import User

class UserRepository:
    def __init__(self, db: Session) -> None:
        self.db = db


    def get_by_email(self, email: str) -> User | None:
        return self.db.query(User).filter(User.email == email).first()

    def get_by_id(self, user_id: int) -> User | None:
        return self.db.query(User).filter(User.id == user_id).first()

    def create(
            self, 
            email: str, 
            password_hash: str, 
            role: str = "user", 
            mfa_method: str = "password",
    ) -> User:
        user = User(
            email=email, 
            password_hash=password_hash, 
            role=role,
            mfa_method=mfa_method,
        )
         
        self.db.add(user)
        self.db.commit()
        self.db.refresh(user) 
        return user  