from fastapi import FastAPI, Request
from fastapi.responses import Response, JSONResponse
from fastapi.middleware.cors import CORSMiddleware
import httpx

app = FastAPI(title="API Gateway")

# Configurar CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MICROSERVICES = {
    "users": "http://users_service:8000",
    "auth": "http://users_service:8000",
    "events": "http://events_service:8001",
    "eventos": "http://events_service:8001",
    "purchases": "http://purchase_service:8002",
    "locations": "http://location_service:8003",
    "notifications": "http://notification_service:8004",
    "tickets": "http://tickets_service:8006",
    "payments": "http://payments_service:8007"
}

@app.api_route("/api/v1/{service}/{path:path}", methods=["GET", "POST", "PUT", "DELETE"])
async def proxy(service: str, path: str, request: Request):
    if service not in MICROSERVICES:
        return JSONResponse(status_code=404, content={"detail": "Servicio no encontrado"})

    # Para el servicio de autenticación, usar la ruta completa
    if service == "auth":
        url = f"{MICROSERVICES[service]}/api/v1/auth/{path}"
    elif service == "events":
        # El servicio de eventos ya tiene el prefijo /api/v1/eventos
        url = f"{MICROSERVICES[service]}/api/v1/eventos/{path}"
    elif service == "eventos":
        # Mapeo directo para eventos
        url = f"{MICROSERVICES[service]}/api/v1/eventos/{path}"
    else:
        url = f"{MICROSERVICES[service]}/api/v1/{service}/{path}"
    
    method = request.method
    headers = dict(request.headers)
    body = await request.body()

    try:
        async with httpx.AsyncClient() as client:
            response = await client.request(
                method, url, headers=headers, content=body
            )
        return Response(content=response.content, status_code=response.status_code, media_type=response.headers.get("content-type", "application/json"))
    except Exception as e:
        return JSONResponse(status_code=500, content={"detail": f"Error interno del servidor: {str(e)}"})