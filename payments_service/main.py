from fastapi import FastAPI
from routes import payments

# 👇 Importaciones necesarias para crear las tablas
from db.database import Base, engine
from models import Payment

# 👇 Crear tablas si no existen
Base.metadata.create_all(bind=engine)

app = FastAPI()
app.include_router(payments.router, prefix="/api/v1/payments", tags=["Payments"])
