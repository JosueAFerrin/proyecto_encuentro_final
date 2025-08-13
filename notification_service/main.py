from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
from db.database import SessionLocal
from threading import Thread
from consumer import consume_login_notifications
from models import Notification

app = FastAPI()

@app.on_event("startup")
def start_consumer():
    # Corre el consumer en segundo plano al iniciar el microservicio
    Thread(target=consume_login_notifications, daemon=True).start()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.get("/")
def health_check():
    return {"message": "Notification service running"}

@app.get("/api/v1/notifications/")
def get_notifications(db: Session = Depends(get_db)):
    try:
        notifications = db.query(Notification).all()
        return notifications
    except Exception as e:
        # Si hay error de base de datos, devolver lista vacía
        return []

@app.put("/api/v1/notifications/{notification_id}/read")
def mark_notification_as_read(notification_id: int, db: Session = Depends(get_db)):
    notification = db.query(Notification).filter(Notification.id == notification_id).first()
    if not notification:
        raise HTTPException(status_code=404, detail="Notificación no encontrada")
    
    notification.leida = True
    db.commit()
    return {"detail": "Notificación marcada como leída"}
