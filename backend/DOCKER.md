# Docker - Backend TODO API

Este documento explica cómo ejecutar el backend usando Docker, sin necesidad de tener Node.js ni Prisma instalados localmente.

## Requisitos previos

- [Docker](https://docs.docker.com/get-docker/) instalado
- [Docker Compose](https://docs.docker.com/compose/install/) instalado

## Ejecutar el backend

```bash
cd backend
docker compose up --build
```

El servidor estará disponible en: **http://localhost:3000**

## Endpoints disponibles

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/health` | Health check |
| GET | `/api/todos` | Listar tareas |
| GET | `/api/todos/:id` | Obtener tarea por ID |
| POST | `/api/todos` | Crear tarea |
| PATCH | `/api/todos/:id` | Actualizar tarea |
| DELETE | `/api/todos/:id` | Eliminar tarea |
| GET | `/api/docs` | Documentación Swagger |

## Verificar que funciona

```bash
# Health check
curl http://localhost:3000/health

# Listar tareas
curl http://localhost:3000/api/todos
```

## Comandos útiles

```bash
# Iniciar en segundo plano
docker compose up -d --build

# Ver logs
docker compose logs -f

# Detener
docker compose down

# Detener y eliminar volúmenes (borra los datos)
docker compose down -v

# Reconstruir sin cache
docker compose build --no-cache
```

## Persistencia de datos

Los datos de SQLite se almacenan en un volumen de Docker llamado `sqlite-data`. Esto significa que los datos persisten entre reinicios del contenedor.

Para eliminar los datos y empezar de cero:

```bash
docker compose down -v
docker compose up --build
```

## Variables de entorno

El contenedor usa las siguientes variables de entorno:

| Variable | Valor | Descripción |
|----------|-------|-------------|
| `NODE_ENV` | development | Entorno de ejecución |
| `PORT` | 3000 | Puerto del servidor |
| `DATABASE_URL` | file:./prisma/dev.db | Ruta de la base de datos SQLite |

## Estructura del Dockerfile

El Dockerfile usa un build multi-stage:

1. **Stage builder**: Instala dependencias y compila TypeScript
2. **Stage production**: Copia solo los archivos necesarios y ejecuta con usuario sin privilegios

Esto resulta en una imagen más pequeña y segura.
