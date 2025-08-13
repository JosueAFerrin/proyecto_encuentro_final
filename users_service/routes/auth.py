from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from db.database import SessionLocal
from services.auth_service import verify_password, create_access_token
from services.user_service import get_user_by_username
from schemas.auth import Token
from services.rabbitmq_publisher import send_login_notification

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.post("/login", response_model=Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = get_user_by_username(db, form_data.username)
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(status_code=400, detail="Incorrect username or password")
    
    # 👉 Envía notificación a RabbitMQ
    send_login_notification(user.username)

    token = create_access_token(data={"sub": user.username})
    return {"access_token": token, "token_type": "bearer"}