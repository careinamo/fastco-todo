# TODO Backend

API REST para gestión de tareas TODO con Express + TypeScript + Prisma.

## Requisitos

- **Node.js 20.x** (LTS)
- **npm** (incluido con Node.js)

### Verificar versión de Node

```bash
node -v
# Debe mostrar v20.x.x
```

Si usas **nvm**, puedes instalar y usar Node 20:

```bash
nvm install 20
nvm use 20
```

## Instalación

1. **Clonar o navegar al directorio del backend:**

```bash
cd backend
```

2. **Instalar dependencias:**

```bash
npm install
```

3. **Configurar variables de entorno:**

```bash
cp .env.example .env
```

El archivo `.env` contiene:

| Variable | Valor por defecto | Descripción |
|----------|-------------------|-------------|
| `DATABASE_URL` | `file:./dev.db` | Ruta a la base de datos SQLite |
| `PORT` | `3000` | Puerto del servidor |
| `NODE_ENV` | `development` | Entorno de ejecución |

4. **Ejecutar migraciones de base de datos:**

```bash
npm run db:migrate
```

Esto crea la base de datos SQLite y aplica el schema de Prisma.

5. **(Opcional) Poblar con datos de ejemplo:**

```bash
npm run db:seed
```

## Ejecución

### Modo desarrollo (con hot-reload)

```bash
npm run dev
```

El servidor inicia en `http://localhost:3000` con recarga automática al guardar cambios.

### Modo producción

1. Compilar TypeScript:

```bash
npm run build
```

2. Iniciar servidor:

```bash
npm start
```

## Endpoints principales

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/health` | Health check |
| GET | `/api/todos` | Listar tareas (con filtros y paginación) |
| GET | `/api/todos/:id` | Obtener tarea por ID |
| POST | `/api/todos` | Crear tarea |
| PUT | `/api/todos/:id` | Actualizar tarea |
| DELETE | `/api/todos/:id` | Eliminar tarea |

### Documentación Swagger

Disponible en: `http://localhost:3000/api-docs`

## Tests

```bash
# Ejecutar todos los tests
npm test

# Ejecutar tests en modo watch
npm run test:watch

# Ejecutar tests con cobertura
npm run test:coverage
```

## Scripts disponibles

| Script | Descripción |
|--------|-------------|
| `npm run dev` | Inicia servidor en modo desarrollo con nodemon |
| `npm run build` | Compila TypeScript a JavaScript |
| `npm start` | Inicia servidor de producción |
| `npm run db:migrate` | Ejecuta migraciones de Prisma |
| `npm run db:seed` | Puebla la base de datos con datos de ejemplo |
| `npm test` | Ejecuta tests con Jest |
| `npm run test:coverage` | Ejecuta tests con reporte de cobertura |
| `npm run lint` | Ejecuta ESLint |

## Estructura del proyecto

```
backend/
├── src/
│   ├── config/          # Configuración (swagger)
│   ├── db/              # Cliente Prisma
│   ├── middlewares/     # Middlewares Express
│   ├── modules/
│   │   └── todos/       # Módulo de tareas (routes, controller, service, repository)
│   ├── utils/           # Utilidades (AppError, asyncHandler)
│   ├── app.ts           # Configuración de Express
│   └── server.ts        # Punto de entrada
├── prisma/
│   ├── schema.prisma    # Schema de la base de datos
│   └── seed.ts          # Script de seed
├── tests/               # Fixtures y helpers de testing
└── postman/             # Colección de Postman
```

## Documentación adicional

- [API.md](./API.md) — Documentación detallada de la API
- [DOCKER.md](./DOCKER.md) — Instrucciones para despliegue con Docker
