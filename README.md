# Sistema de Control de Finanzas Personales

Sistema web completo para el control y análisis de finanzas personales con alertas automáticas, presupuestos avanzados y reportes comparativos.

## 🚀 Características

- ✅ **Multiusuario**: Sistema con autenticación y datos separados por usuario
- 💰 **Registro de Gastos**: Interfaz rápida y simple para registrar gastos diarios
- 🌍 **Soporte Global de Monedas**: Más de 30 monedas soportadas
- 💳 **Presupuestos Mensuales**: Sistema avanzado con alertas al 50%, 75% y 100%
- 🔔 **Alertas Inteligentes**: Notificaciones periódicas configurables
- 📊 **Reportes Comparativos**: Análisis mes vs mes y promedios
- 📄 **Exportación**: PDF y Excel para análisis externo
- ☁️ **Sincronización en la Nube**: Acceso desde cualquier dispositivo
- 🎨 **Light/Dark Mode**: Interfaz adaptable

## 📋 Requisitos

- Python 3.8+
- pip (gestor de paquetes de Python)
- Navegador web moderno

## 🛠️ Instalación

### Backend

1. Navegar al directorio del backend:
```bash
cd backend
```

2. Instalar dependencias:
```bash
pip install -r requirements.txt
```

3. (Opcional) Crear archivo `.env` para configuración:
```env
DATABASE_URL=sqlite:///./finance_app.db
SECRET_KEY=tu-clave-secreta-cambiar-en-produccion
```

4. Iniciar el servidor:
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

El backend estará disponible en `http://localhost:8000`

### Frontend

1. Abrir el archivo `frontend/js/api.js` y verificar que la URL de la API sea correcta:
```javascript
const API_URL = 'http://localhost:8000/api';
```

2. Servir los archivos del frontend con cualquier servidor web. Opciones:

**Opción 1 - Python HTTP Server:**
```bash
cd frontend
python -m http.server 3000
```

**Opción 2 - Live Server (VS Code):**
- Instalar extensión "Live Server"
- Click derecho en `index.html` → "Open with Live Server"

**Opción 3 - Node.js http-server:**
```bash
npm install -g http-server
cd frontend
http-server -p 3000
```

El frontend estará disponible en `http://localhost:3000`

## 📖 Uso

1. **Registro**: Crear una cuenta desde la página principal
2. **Login**: Iniciar sesión con tus credenciales
3. **Dashboard**: 
   - Registra gastos diarios
   - Configura presupuestos mensuales
   - Visualiza reportes y estadísticas
   - Exporta tus datos
   - Personaliza alertas y configuración

## 🏗️ Arquitectura

### Backend (FastAPI)
```
backend/
├── app/
│   ├── main.py              # Punto de entrada
│   ├── database.py          # Configuración de BD
│   ├── models.py            # Modelos SQLAlchemy
│   ├── schemas.py           # Modelos Pydantic
│   ├── auth.py              # Autenticación JWT
│   ├── config.py            # Configuración
│   ├── routers/             # Endpoints REST
│   │   ├── users.py
│   │   ├── expenses.py
│   │   ├── categories.py
│   │   ├── budgets.py
│   │   ├── reports.py
│   │   └── notifications.py
│   └── services/            # Lógica de negocio
│       ├── alert_service.py
│       ├── report_service.py
│       └── export_service.py
└── requirements.txt
```

### Frontend (Vanilla JS)
```
frontend/
├── index.html               # Página principal
├── login.html               # Login
├── dashboard.html           # Dashboard
├── css/
│   ├── styles.css           # Estilos base
│   ├── light.css            # Tema claro
│   └── dark.css             # Tema oscuro
└── js/
    ├── api.js               # Cliente API
    ├── auth.js              # Autenticación
    ├── expenses.js          # Gestión de gastos
    ├── budgets.js           # Gestión de presupuestos
    ├── reports.js           # Reportes
    └── notifications.js     # Notificaciones
```

## 🔒 Seguridad

- Autenticación JWT
- Contraseñas hasheadas con bcrypt
- Separación estricta de datos por usuario
- Tokens con expiración configurable

## 📊 API Endpoints

### Usuarios
- `POST /api/users/register` - Registrar usuario
- `POST /api/users/login` - Iniciar sesión
- `GET /api/users/me` - Información del usuario
- `PUT /api/users/me` - Actualizar usuario
- `GET /api/users/settings` - Obtener configuración
- `PUT /api/users/settings` - Actualizar configuración

### Gastos
- `GET /api/expenses/` - Listar gastos
- `POST /api/expenses/` - Crear gasto
- `PUT /api/expenses/{id}` - Actualizar gasto
- `DELETE /api/expenses/{id}` - Eliminar gasto
- `GET /api/expenses/today/summary` - Resumen del día

### Categorías
- `GET /api/categories/` - Listar categorías
- `POST /api/categories/` - Crear categoría
- `PUT /api/categories/{id}` - Actualizar categoría
- `DELETE /api/categories/{id}` - Eliminar categoría

### Presupuestos
- `GET /api/budgets/` - Listar presupuestos
- `POST /api/budgets/` - Crear presupuesto
- `PUT /api/budgets/{id}` - Actualizar presupuesto
- `DELETE /api/budgets/{id}` - Eliminar presupuesto
- `GET /api/budgets/status` - Estado de presupuestos

### Reportes
- `GET /api/reports/categories` - Resumen por categoría
- `GET /api/reports/comparative` - Reporte comparativo
- `GET /api/reports/export/pdf` - Exportar PDF
- `GET /api/reports/export/excel` - Exportar Excel

### Notificaciones
- `GET /api/notifications/check` - Verificar notificaciones
- `GET /api/notifications/daily-summary` - Resumen diario
- `GET /api/notifications/budget-alerts` - Alertas de presupuesto

## 🔧 Configuración Avanzada

### Base de Datos

**Desarrollo (SQLite):**
```python
DATABASE_URL = "sqlite:///./finance_app.db"
```

**Producción (PostgreSQL):**
```python
DATABASE_URL = "postgresql://user:password@localhost/finance_db"
```

### Alertas

Las alertas son configurables por usuario:
- Frecuencia: Cada N minutos (por defecto 150 = 2h 30min)
- Horario activo: Hora inicio y fin
- Activar/desactivar globalmente

## 📱 Notificaciones

El sistema usa la API de Notificaciones del navegador. Para habilitarlas:
1. El navegador solicitará permisos al cargar el dashboard
2. Las notificaciones aparecerán según la configuración del usuario
3. Funcionan en segundo plano mientras la pestaña esté abierta

## 🚀 Despliegue en Producción

### Backend
1. Configurar PostgreSQL
2. Establecer `SECRET_KEY` segura en variables de entorno
3. Usar servidor WSGI (gunicorn, uvicorn)
4. Configurar HTTPS
5. Configurar CORS apropiadamente

### Frontend
1. Desplegar archivos estáticos en servidor web
2. Actualizar `API_URL` en `api.js`
3. Configurar HTTPS

## 📄 Licencia

Este proyecto es de código abierto y está disponible bajo la licencia MIT.

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:
1. Fork el proyecto
2. Crea una rama para tu feature
3. Commit tus cambios
4. Push a la rama
5. Abre un Pull Request

## 📞 Soporte

Para reportar bugs o solicitar features, por favor abre un issue en el repositorio del proyecto.

---

**¡Toma el control de tus finanzas personales! 💰📊**