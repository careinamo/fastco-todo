# API Reference — TODO Backend

Base URL configurable. Sin autenticación. Paginación opcional.

---

## Objeto Todo

Todas las respuestas de datos usan este objeto:

```json
{
  "id": "cmrb5h3ga0000w3ubuogff99c",
  "title": "Comprar leche",
  "description": "Ir al supermercado",
  "completed": false,
  "createdAt": "2026-07-07T21:17:36.826Z",
  "updatedAt": "2026-07-07T21:17:36.826Z"
}
```

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `id` | string | no | ID único generado automáticamente (cuid) |
| `title` | string | no | Título de la tarea |
| `description` | string | **sí** | Descripción opcional. Puede ser `null` |
| `completed` | boolean | no | `false` = pendiente, `true` = completada |
| `createdAt` | string (ISO 8601) | no | Fecha de creación |
| `updatedAt` | string (ISO 8601) | no | Fecha de última modificación |

---

## Formato de respuesta

**Siempre** se devuelve un envelope consistente:

```json
// Éxito
{ "success": true, "data": <payload> }

// Error
{ "success": false, "error": { "message": "...", "details": [...] } }
```

---

## Endpoints

### GET /health

Verifica que el servidor está activo.

**Respuesta 200:**
```json
{
  "status": "ok",
  "timestamp": "2026-07-07T21:00:00.000Z"
}
```

---

### GET /api/todos

Lista todas las tareas. Soporta filtros opcionales y paginación por query params.

**Query params (todos opcionales):**

| Param | Tipo | Valores válidos | Default | Descripción |
|-------|------|-----------------|---------|-------------|
| `status` | string | `pending` \| `completed` | — | Filtra por estado. `pending` = no completadas, `completed` = completadas |
| `search` | string | cualquier texto | — | Búsqueda parcial por título (case-insensitive no disponible en SQLite, busca tal cual) |
| `orderBy` | string | `createdAt_asc` \| `createdAt_desc` | `createdAt_desc` | Ordena por fecha de creación |
| `page` | integer | ≥ 1 | — | Número de página. Si se omite (junto con limit), no hay paginación |
| `limit` | integer | 1-100 | 10 (si hay page) | Registros por página. Máximo 100 |

**Ejemplos:**
```
GET /api/todos
GET /api/todos?status=pending
GET /api/todos?status=completed
GET /api/todos?search=comprar
GET /api/todos?orderBy=createdAt_asc
GET /api/todos?status=pending&search=leche&orderBy=createdAt_asc
GET /api/todos?page=1&limit=10
GET /api/todos?page=2&limit=5&status=pending
```

**Respuesta 200 (sin paginación):**
```json
{
  "success": true,
  "data": [
    {
      "id": "cmrb5hax80001w3ubk9p144yh",
      "title": "Segunda tarea",
      "description": null,
      "completed": false,
      "createdAt": "2026-07-07T21:17:46.508Z",
      "updatedAt": "2026-07-07T21:17:46.508Z"
    },
    {
      "id": "cmrb5h3ga0000w3ubuogff99c",
      "title": "Tarea de ejemplo",
      "description": "Descripción de ejemplo",
      "completed": false,
      "createdAt": "2026-07-07T21:17:36.826Z",
      "updatedAt": "2026-07-07T21:17:36.826Z"
    }
  ]
}
```

> Si no hay tareas (o ninguna coincide con el filtro), `data` es un array vacío `[]`.

**Respuesta 200 (con paginación — page y/o limit presentes):**
```json
{
  "success": true,
  "data": [
    {
      "id": "cmrb5hax80001w3ubk9p144yh",
      "title": "Segunda tarea",
      "description": null,
      "completed": false,
      "createdAt": "2026-07-07T21:17:46.508Z",
      "updatedAt": "2026-07-07T21:17:46.508Z"
    }
  ],
  "pagination": {
    "total": 25,
    "page": 1,
    "limit": 10,
    "totalPages": 3,
    "hasNext": true,
    "hasPrev": false
  }
}
```

**Objeto pagination:**

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `total` | integer | Total de registros que coinciden con los filtros |
| `page` | integer | Página actual |
| `limit` | integer | Registros por página |
| `totalPages` | integer | Total de páginas |
| `hasNext` | boolean | `true` si hay página siguiente |
| `hasPrev` | boolean | `true` si hay página anterior |

**Respuesta 400 — status inválido:**
```json
{
  "success": false,
  "error": {
    "message": "Error de validación",
    "details": [
      {
        "field": "status",
        "message": "Invalid enum value. Expected 'pending' | 'completed', received 'invalid'"
      }
    ]
  }
}
```

---

### GET /api/todos/:id

Obtiene una tarea por su ID.

**Parámetros de ruta:**
- `id` (string, requerido) — ID de la tarea

**Respuesta 200:**
```json
{
  "success": true,
  "data": {
    "id": "cmrb5h3ga0000w3ubuogff99c",
    "title": "Tarea de ejemplo",
    "description": "Descripción de ejemplo",
    "completed": false,
    "createdAt": "2026-07-07T21:17:36.826Z",
    "updatedAt": "2026-07-07T21:17:36.826Z"
  }
}
```

**Respuesta 404:**
```json
{
  "success": false,
  "error": {
    "message": "Tarea no encontrada"
  }
}
```

---

### POST /api/todos

Crea una nueva tarea.

**Request body (JSON):**

| Campo | Tipo | Requerido | Validación |
|-------|------|-----------|------------|
| `title` | string | **sí** | No vacío, máximo 200 caracteres |
| `description` | string | no | Máximo 1000 caracteres |

```json
// Con descripción
{
  "title": "Comprar leche",
  "description": "Ir al supermercado del centro"
}

// Sin descripción
{
  "title": "Llamar al médico"
}
```

**Respuesta 201:**
```json
{
  "success": true,
  "data": {
    "id": "cmrb5h3ga0000w3ubuogff99c",
    "title": "Comprar leche",
    "description": "Ir al supermercado del centro",
    "completed": false,
    "createdAt": "2026-07-07T21:17:36.826Z",
    "updatedAt": "2026-07-07T21:17:36.826Z"
  }
}
```

**Respuesta 400 — título faltante:**
```json
{
  "success": false,
  "error": {
    "message": "Error de validación",
    "details": [
      {
        "field": "title",
        "message": "Required"
      }
    ]
  }
}
```

**Respuesta 400 — título vacío:**
```json
{
  "success": false,
  "error": {
    "message": "Error de validación",
    "details": [
      {
        "field": "title",
        "message": "String must contain at least 1 character(s)"
      }
    ]
  }
}
```

---

### PATCH /api/todos/:id

Actualización parcial de una tarea. Se pueden enviar uno o varios campos; solo se actualizan los que se incluyen en el body.

**Parámetros de ruta:**
- `id` (string, requerido) — ID de la tarea

**Request body (JSON) — todos los campos son opcionales:**

| Campo | Tipo | Validación |
|-------|------|------------|
| `title` | string | No vacío, máximo 200 caracteres |
| `description` | string | Máximo 1000 caracteres |
| `completed` | boolean | `true` o `false` |

```json
// Marcar como completada
{ "completed": true }

// Actualizar título
{ "title": "Nuevo título" }

// Actualizar varios campos a la vez
{
  "title": "Título actualizado",
  "description": "Nueva descripción",
  "completed": true
}
```

**Respuesta 200:**
```json
{
  "success": true,
  "data": {
    "id": "cmrb5h3ga0000w3ubuogff99c",
    "title": "Título actualizado",
    "description": "Nueva descripción",
    "completed": true,
    "createdAt": "2026-07-07T21:17:36.826Z",
    "updatedAt": "2026-07-07T21:30:00.000Z"
  }
}
```

**Respuesta 404:**
```json
{
  "success": false,
  "error": {
    "message": "Tarea no encontrada"
  }
}
```

**Respuesta 400 — tipo incorrecto:**
```json
{
  "success": false,
  "error": {
    "message": "Error de validación",
    "details": [
      {
        "field": "completed",
        "message": "Expected boolean, received string"
      }
    ]
  }
}
```

---

### DELETE /api/todos/:id

Elimina una tarea permanentemente.

**Parámetros de ruta:**
- `id` (string, requerido) — ID de la tarea

**Respuesta 204:** Sin body (No Content).

**Respuesta 404:**
```json
{
  "success": false,
  "error": {
    "message": "Tarea no encontrada"
  }
}
```

---

## Códigos HTTP usados

| Código | Significado |
|--------|-------------|
| 200 | OK — GET y PATCH exitosos |
| 201 | Created — POST exitoso |
| 204 | No Content — DELETE exitoso (sin body) |
| 400 | Bad Request — Error de validación |
| 404 | Not Found — Recurso no encontrado |
| 500 | Internal Server Error — Error inesperado del servidor |

---

## Notas para el frontend

- **No hay autenticación.** Todas las peticiones son públicas.
- **No hay paginación.** `GET /api/todos` siempre devuelve todos los registros que coincidan con los filtros.
- **El orden por defecto** es `createdAt_desc` (las más recientes primero).
- **`description` puede ser `null`**, hay que manejarlo en la UI.
- **DELETE devuelve 204 sin body** — no hay que parsear el body en ese caso.
- El header `Content-Type: application/json` es requerido en POST y PATCH.
- CORS está habilitado para todos los orígenes.
