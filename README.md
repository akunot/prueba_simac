# 🌦️ Sistema de Homogenización Climática — SIMAC

> Transforma series temporales irregulares de estaciones meteorológicas en intervalos cinco-minutales homogéneos mediante interpolación lineal, asignación directa y etiquetado `ND`.

---

## Tabla de Contenidos

1. [Arquitectura del Sistema](#arquitectura-del-sistema)
2. [Algoritmo de Interpolación](#algoritmo-de-interpolación)
3. [Stack Tecnológico](#stack-tecnológico)
4. [Instalación Local](#instalación-local)
5. [Despliegue con Docker Compose](#despliegue-con-docker-compose)
6. [Documentación de la API](#documentación-de-la-api)
7. [Estructura del Proyecto](#estructura-del-proyecto)
8. [Variables de Entorno](#variables-de-entorno)

---

## Arquitectura del Sistema

```
┌─────────────────────────────────────────────────────────────────────┐
│                          Docker Network                              │
│                                                                     │
│  ┌───────────────┐     ┌───────────────────┐     ┌──────────────┐  │
│  │   FRONTEND    │────▶│     BACKEND       │────▶│  DATABASE    │  │
│  │               │     │                   │     │              │  │
│  │  React + Vite │     │  Python FastAPI   │     │  PostgreSQL  │  │
│  │  Chart.js     │     │  Pydantic Models  │     │  15-alpine   │  │
│  │  Nginx:80     │     │  Uvicorn:8000     │     │  Port: 5432  │  │
│  └───────────────┘     └───────────────────┘     └──────────────┘  │
│         │                       │                        │          │
│         └───────────────────────┴────────────────────────┘          │
│                        simac-network (bridge)                        │
└─────────────────────────────────────────────────────────────────────┘
```

**Flujo de datos:**

```
Usuario
  │
  ▼
[React] ──── POST /homogenize ────▶ [FastAPI]
                                        │
                                   Aplica reglas
                                   de negocio
                                        │
                               ┌────────┴──────────┐
                               │                   │
                          Interpolación        Persistencia
                          Lineal / ND          PostgreSQL
                               │
                               ▼
                     [React] ◀──── JSON procesado
                         │
                    Chart.js + Tabla
                    comparativa
```

---

## Algoritmo de Interpolación

El núcleo del sistema aplica la siguiente lógica para cada timestamp cinco-minutal objetivo **t**:

### Búsqueda de vecinos

Para cada punto objetivo `t`, se buscan dos registros fuente:
- **Anterior** (`t_prev`): último registro en el intervalo `[t − 5min, t)`
- **Posterior** (`t_next`): primer registro en el intervalo `(t, t + 5min]`

### Tabla de decisión

| Distancia anterior (`Δt₁`) | Distancia posterior (`Δt₂`) | Acción                     |
|:---------------------------:|:----------------------------:|:---------------------------|
| `< 5 min` y tiene dato      | `< 5 min` y tiene dato       | **Interpolación lineal**   |
| `< 2.5 min` y tiene dato    | `> 5 min` o sin dato         | **Tomar dato anterior**    |
| `> 5 min` o sin dato        | `< 2.5 min` y tiene dato     | **Tomar dato posterior**   |
| cualquier otro caso         | cualquier otro caso          | **Etiquetar `ND`**         |

### Fórmula de interpolación lineal

Para variables numéricas continuas (temperatura, presión, humedad, etc.):

$$f(t) = v_1 + \left(\frac{t - t_1}{t_2 - t_1}\right) \cdot (v_2 - v_1)$$

Donde:

| Símbolo | Significado |
|---------|-------------|
| `t`     | Timestamp objetivo (tiempo cinco-minutal) |
| `t₁`   | Timestamp del registro anterior más cercano |
| `t₂`   | Timestamp del registro posterior más cercano |
| `v₁`   | Valor de la variable en `t₁` |
| `v₂`   | Valor de la variable en `t₂` |
| `f(t)` | Valor interpolado para el instante objetivo |

> **Nota:** Para variables categóricas como `dir_viento_rosa` (e.g., `"SSE"`, `"E"`) se aplica la misma regla de selección (anterior/posterior/ND) pero **no** se interpola: se toma el valor del registro más cercano en tiempo.

### Ejemplo ilustrativo (datos de Tabla 1 → Tabla 2)

```
Objetivo: 19:40:00

  t₁ = 19:36:21  →  Δt₁ = 3m 39s  (<5 min)  ✅
  t₂ = 19:42:24  →  Δt₂ = 2m 24s  (<5 min)  ✅
  → INTERPOLACIÓN LINEAL

  temp:  f(19:40) = 16.17 + ((19:40 - 19:36:21) / (19:42:24 - 19:36:21)) × (16.11 - 16.17)
               = 16.17 + (219s / 363s) × (-0.06) = 16.13 ✓
```

---

## Stack Tecnológico

| Capa         | Tecnología              | Versión   | Justificación |
|--------------|-------------------------|-----------|---------------|
| Frontend     | React + Vite            | 18 / 5    | SPA rápida, HMR en dev |
| Visualización| Chart.js                | 4.x       | Gráficas canvas performativas |
| Backend      | Python + FastAPI        | 3.11 / 0.110 | Tipado estático, async nativo, OpenAPI gratis |
| Validación   | Pydantic v2             | 2.x       | Modelos de datos robustos |
| Base de datos| PostgreSQL              | 15-alpine | ACID, JSON nativo, consultas temporales |
| ORM          | SQLAlchemy + asyncpg    | 2.x       | Async ORM, migraciones con Alembic |
| DevOps       | Docker Compose          | v2.x      | Orquestación multi-contenedor |
| Servidor web | Nginx                   | alpine    | Proxy inverso + assets estáticos |

---

## Instalación Local

### Prerrequisitos

```bash
# Verificar versiones mínimas requeridas
node --version    # >= 18.x
python --version  # >= 3.11
docker --version  # >= 24.x
docker compose version  # >= 2.x
```

### Backend (FastAPI)

```bash
cd backend

# Crear entorno virtual
python -m venv .venv
source .venv/bin/activate   # Linux / WSL2

# Instalar dependencias
pip install -r requirements.txt

# Configurar variables de entorno
cp .env.example .env
# Editar .env con los datos de tu PostgreSQL local

# Ejecutar migraciones
alembic upgrade head

# Levantar servidor de desarrollo
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend (React)

```bash
cd frontend_simac

# Instalar dependencias
npm install

# Variables de entorno
cp .env.example .env.local
# Ajustar VITE_API_URL=http://localhost:8000

# Iniciar en modo desarrollo
npm run dev
```

---

## Despliegue con Docker Compose

### Estructura del `docker-compose.yml`

```yaml
version: "3.9"

services:

  db:
    image: postgres:15-alpine
    container_name: simac-db
    restart: unless-stopped
    environment:
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
      POSTGRES_DB: ${POSTGRES_DB}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    networks:
      - simac-network
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_USER}"]
      interval: 10s
      timeout: 5s
      retries: 5

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: simac-backend
    restart: unless-stopped
    env_file: .env
    depends_on:
      db:
        condition: service_healthy
    networks:
      - simac-network
    ports:
      - "8000:8000"

  frontend:
    build:
      context: ./frontend_simac
      dockerfile: Dockerfile
    container_name: simac-frontend
    restart: unless-stopped
    depends_on:
      - backend
    networks:
      - simac-network
    ports:
      - "80:80"

volumes:
  postgres_data:
    driver: local

networks:
  simac-network:
    driver: bridge
```

### Comandos de despliegue (Linux / Debian / WSL2)

```bash
# 1. Clonar el repositorio
git clone https://github.com/<usuario>/simac-homogenizacion.git
cd simac-homogenizacion

# 2. Crear archivo de variables de entorno
cp .env.example .env
# Editar con un editor de texto:
nano .env

# 3. Construir imágenes (primera vez o tras cambios en código)
docker compose build --no-cache

# 4. Levantar todos los contenedores en segundo plano
docker compose up -d

# 5. Verificar que los tres contenedores estén corriendo
docker compose ps

# 6. Ver logs en tiempo real (opcional)
docker compose logs -f

# 7. Ejecutar migraciones de base de datos (primera vez)
docker compose exec backend alembic upgrade head

# 8. Acceder a la aplicación
#    Frontend  →  http://localhost
#    API docs  →  http://localhost:8000/docs

# ── Comandos de mantenimiento ──────────────────────────────────────

# Detener contenedores (preserva volúmenes)
docker compose down

# Detener y eliminar volúmenes (borra todos los datos)
docker compose down -v

# Reconstruir solo el backend
docker compose up -d --build backend

# Inspeccionar base de datos
docker compose exec db psql -U ${POSTGRES_USER} -d ${POSTGRES_DB}
```

---

## Documentación de la API

La API expone documentación interactiva automática en:
- **Swagger UI:** `http://localhost:8000/docs`
- **ReDoc:**      `http://localhost:8000/redoc`

---

### `POST /homogenize`

Procesa un conjunto de registros irregulares y devuelve los datos normalizados a intervalos de 5 minutos.

**Request**

```http
POST /homogenize
Content-Type: application/json
```

```json
{
  "station_id": "EST_001",
  "records": [
    {
      "fecha": "11/5/2015",
      "hora": "19:36:21",
      "temp": 16.17,
      "vel_viento": 0,
      "dir_viento": 169,
      "dir_viento_rosa": "S",
      "presion": 594.36,
      "humedad": 94,
      "ppt_cincom": 6.6,
      "rad_solar": 0,
      "evt_cincom": 1.83
    },
    {
      "fecha": "11/5/2015",
      "hora": "19:42:24",
      "temp": 16.11,
      "vel_viento": 0.89,
      "dir_viento": 165,
      "dir_viento_rosa": "SSE",
      "presion": 594.44,
      "humedad": 94,
      "ppt_cincom": 0,
      "rad_solar": 0,
      "evt_cincom": 0
    }
  ]
}
```

**Response `200 OK`**

```json
{
  "calculation_id": "a3f8c2d1-...",
  "station_id": "EST_001",
  "processed_at": "2024-11-05T20:15:00Z",
  "results": [
    {
      "fecha": "11/5/2015",
      "hora": "19:35:00",
      "temp": 16.17,
      "vel_viento": 0,
      "dir_viento": 169,
      "dir_viento_rosa": "S",
      "presion": 594.36,
      "humedad": 94,
      "ppt_cincom": 6.6,
      "rad_solar": 0,
      "evt_cincom": 1.83,
      "method": "direct_previous"
    },
    {
      "fecha": "11/5/2015",
      "hora": "19:40:00",
      "temp": 16.13,
      "vel_viento": 0.54,
      "dir_viento": 166.59,
      "dir_viento_rosa": "SSE",
      "presion": 594.41,
      "humedad": 94,
      "ppt_cincom": 2.62,
      "rad_solar": 0,
      "evt_cincom": 0.73,
      "method": "linear_interpolation"
    },
    {
      "fecha": "11/5/2015",
      "hora": "20:00:00",
      "temp": "ND",
      "vel_viento": "ND",
      "dir_viento": "ND",
      "dir_viento_rosa": "ND",
      "presion": "ND",
      "humedad": "ND",
      "ppt_cincom": "ND",
      "rad_solar": "ND",
      "evt_cincom": "ND",
      "method": "nd"
    }
  ]
}
```

**Códigos de respuesta**

| Código | Descripción |
|--------|-------------|
| `200`  | Procesamiento exitoso |
| `422`  | Error de validación (Pydantic) — body malformado |
| `500`  | Error interno del servidor |

---

### `GET /history`

Recupera los últimos cálculos almacenados en la base de datos.

**Request**

```http
GET /history?limit=10&offset=0&station_id=EST_001
```

**Parámetros de query**

| Parámetro    | Tipo     | Default | Descripción |
|--------------|----------|---------|-------------|
| `limit`      | `int`    | `10`    | Cantidad de registros a retornar (máx. 100) |
| `offset`     | `int`    | `0`     | Paginación — registros a omitir |
| `station_id` | `string` | `null`  | Filtro opcional por estación |

**Response `200 OK`**

```json
{
  "total": 42,
  "limit": 10,
  "offset": 0,
  "items": [
    {
      "calculation_id": "a3f8c2d1-...",
      "station_id": "EST_001",
      "processed_at": "2024-11-05T20:15:00Z",
      "record_count": 8,
      "nd_count": 1
    }
  ]
}
```

---

## Estructura del Proyecto

```
simac-homogenizacion/
│
├── docker-compose.yml
├── .env.example
├── README.md
│
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── alembic.ini
│   ├── alembic/
│   │   └── versions/
│   └── app/
│       ├── main.py               # Entrypoint FastAPI
│       ├── core/
│       │   ├── config.py         # Settings (Pydantic BaseSettings)
│       │   └── database.py       # Engine async + SessionLocal
│       ├── models/
│       │   └── calculation.py    # SQLAlchemy ORM models
│       ├── schemas/
│       │   ├── station.py        # Pydantic input/output schemas
│       │   └── history.py
│       ├── services/
│       │   └── interpolation.py  # Lógica de negocio central
│       └── routers/
│           ├── homogenize.py     # POST /homogenize
│           └── history.py        # GET /history
│
└── frontend/
    ├── Dockerfile
    ├── nginx.conf
    ├── package.json
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── components/
        │   ├── FileUploader.jsx      # Botón de carga JSON
        │   ├── ComparisonTable.jsx   # Tabla original vs cinco-minutal
        │   └── TemperatureChart.jsx  # Chart.js línea de temperatura
        ├── services/
        │   └── api.js                # Axios calls al backend
        └── hooks/
            └── useHomogenize.js      # Custom hook con estado
```

---

## Variables de Entorno

```ini
# .env.example

# PostgreSQL
POSTGRES_USER=simac_user
POSTGRES_PASSWORD=simac_secret
POSTGRES_DB=simac_db
POSTGRES_HOST=db
POSTGRES_PORT=5432

# Backend
DATABASE_URL=postgresql+asyncpg://${POSTGRES_USER}:${POSTGRES_PASSWORD}@${POSTGRES_HOST}:${POSTGRES_PORT}/${POSTGRES_DB}
ALLOWED_ORIGINS=http://localhost,http://localhost:80

# Frontend (build time)
VITE_API_URL=http://localhost:8000
```

---

## Licencia

Este proyecto fue desarrollado como prueba técnica para la convocatoria SIMAC.
