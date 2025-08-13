# Plataforma de Eventos Encuentro

Una plataforma completa para la gestión y compra de entradas de eventos, construida con arquitectura de microservicios y un frontend moderno en React.

## 🚀 Características Principales

### 3.2.1 Registro y Autenticación de Usuarios
- ✅ Registro de nuevos usuarios (organizadores y asistentes)
- ✅ Formularios con validación completa de campos
- ✅ Autenticación mediante correo y contraseña
- ✅ Gestión de sesiones con JWT
- ✅ Preparado para autenticación con terceros (Google/Facebook)

### 3.2.2 Gestión de Eventos
- ✅ Creación de eventos con detalles completos
- ✅ Edición y eliminación de eventos
- ✅ Activación/desactivación de visualización pública
- ✅ Gestión de localidades y precios
- ✅ Dashboard para organizadores

### 3.2.3 Compra de Entradas
- ✅ Visualización de eventos disponibles
- ✅ Tablero interactivo de selección de localidades
- ✅ Proceso de compra con pasarela de pago
- ✅ Confirmación inmediata por email
- ✅ Actualización en tiempo real de disponibilidad

### 3.2.4 Notificaciones y Actualizaciones en Tiempo Real
- ✅ Notificaciones automáticas de eventos importantes
- ✅ Confirmaciones de compra
- ✅ Recordatorios antes del evento
- ✅ Actualizaciones en tiempo real del tablero de localidades
- ✅ Sistema de notificaciones push

## 🏗️ Arquitectura

### Backend (Microservicios)
- **API Gateway**: Punto de entrada único para todas las peticiones
- **Users Service**: Gestión de usuarios y autenticación
- **Events Service**: Gestión de eventos
- **Location Service**: Gestión de localidades y asientos
- **Purchase Service**: Procesamiento de compras
- **Payments Service**: Integración con pasarelas de pago
- **Tickets Service**: Generación y gestión de entradas
- **Notification Service**: Sistema de notificaciones

### Frontend
- **React 18** con TypeScript
- **Tailwind CSS** para estilos
- **React Router** para navegación
- **React Hook Form** para formularios
- **Axios** para comunicación con API
- **React Hot Toast** para notificaciones
- **Lucide React** para iconos

### Base de Datos y Mensajería
- **PostgreSQL** como base de datos principal
- **RabbitMQ** para comunicación entre microservicios

## 🛠️ Tecnologías Utilizadas

### Backend
- FastAPI (Python)
- SQLAlchemy (ORM)
- PostgreSQL
- RabbitMQ
- Docker & Docker Compose

### Frontend
- React 18
- TypeScript
- Tailwind CSS
- React Router DOM
- React Hook Form
- Axios
- React Hot Toast

### DevOps
- Docker
- Docker Compose
- Nginx (para el frontend)

## 📦 Instalación y Configuración

### Prerrequisitos
- Docker
- Docker Compose
- Node.js 18+ (para desarrollo local del frontend)

### 1. Clonar el repositorio
```bash
git clone <repository-url>
cd proyecto-encuentro
```

### 2. Configurar variables de entorno
Crear archivos `.env` en cada servicio con las configuraciones necesarias:

```bash
# users_service/.env
DATABASE_URL=postgresql://postgres:postgres@db_encuentro:5432/encuentro_db
SECRET_KEY=your-secret-key
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# events_service/.env
DATABASE_URL=postgresql://postgres:postgres@db_encuentro:5432/encuentro_db

# purchase_service/.env
DATABASE_URL=postgresql://postgres:postgres@db_encuentro:5432/encuentro_db

# location_service/.env
DATABASE_URL=postgresql://postgres:postgres@db_encuentro:5432/encuentro_db

# tickets_service/.env
DATABASE_URL=postgresql://postgres:postgres@db_encuentro:5432/encuentro_db

# payments_service/.env
DATABASE_URL=postgresql://postgres:postgres@db_encuentro:5432/encuentro_db
```

### 3. Ejecutar con Docker Compose
```bash
# Construir y ejecutar todos los servicios
docker-compose up --build

# Ejecutar en segundo plano
docker-compose up -d --build
```

### 4. Acceder a la aplicación
- **Frontend**: http://localhost:3000
- **API Gateway**: http://localhost:8005
- **RabbitMQ Management**: http://localhost:15672

## 🚀 Desarrollo Local

### Frontend
```bash
cd frontend
npm install
npm start
```

### Backend (servicio individual)
```bash
cd users_service
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

## 📁 Estructura del Proyecto

```
proyecto encuentro/
├── frontend/                 # Aplicación React
│   ├── src/
│   │   ├── components/      # Componentes React
│   │   ├── contexts/        # Contextos (Auth, etc.)
│   │   ├── services/        # Servicios de API
│   │   ├── types/           # Tipos TypeScript
│   │   └── App.tsx          # Componente principal
│   ├── public/              # Archivos públicos
│   ├── package.json         # Dependencias
│   └── Dockerfile           # Configuración Docker
├── api_gateway/             # Gateway de API
├── users_service/           # Servicio de usuarios
├── events_service/          # Servicio de eventos
├── location_service/        # Servicio de localidades
├── purchase_service/        # Servicio de compras
├── payments_service/        # Servicio de pagos
├── tickets_service/         # Servicio de entradas
├── notification_service/    # Servicio de notificaciones
├── docker-compose.yml       # Configuración Docker Compose
└── README.md               # Documentación
```

## 🔧 Configuración de Desarrollo

### Variables de Entorno del Frontend
```bash
# frontend/.env
REACT_APP_API_URL=http://localhost:8005
```

### Scripts Útiles
```bash
# Ver logs de todos los servicios
docker-compose logs -f

# Ver logs de un servicio específico
docker-compose logs -f frontend

# Reiniciar un servicio
docker-compose restart frontend

# Detener todos los servicios
docker-compose down

# Limpiar volúmenes
docker-compose down -v
```

## 🧪 Testing

### Frontend
```bash
cd frontend
npm test
```

### Backend
```bash
# Para cada servicio
cd users_service
python -m pytest
```

## 📊 Monitoreo

- **RabbitMQ Management**: http://localhost:15672
  - Usuario: guest
  - Contraseña: guest

- **Logs de Docker**: `docker-compose logs -f`

## 🔒 Seguridad

- Autenticación JWT
- Validación de formularios
- Headers de seguridad en Nginx
- CORS configurado
- Encriptación de contraseñas

## 🚀 Despliegue

### Producción
```bash
# Construir para producción
docker-compose -f docker-compose.prod.yml up --build -d
```

### Variables de Entorno de Producción
Asegúrate de configurar las variables de entorno apropiadas para producción:
- Secretos seguros
- URLs de base de datos
- Configuración de SSL
- Variables de entorno del frontend

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📝 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

## 📞 Soporte

Para soporte técnico o preguntas sobre el proyecto, por favor contacta al equipo de desarrollo.

---

**Nota**: Este proyecto está en desarrollo activo. Algunas características pueden estar en implementación o sujetas a cambios.
