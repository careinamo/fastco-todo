# Tareas — Frontend

Frontend de un CRUD de tareas (TODOs) construido con **TanStack Start**, **React 19**, **Tailwind CSS v4** y **shadcn/ui**. Se conecta a una API REST pública para listar, crear, editar, eliminar y filtrar tareas.

## Requisitos

- Ubuntu 24.04 LTS
- Git
- Node.js 22+ (solo como base)
- Bun 1.2+ (gestor de paquetes y runtime que usamos)

## 1. Instalar dependencias del sistema

### Actualizar el sistema

```bash
sudo apt update && sudo apt upgrade -y
```

### Instalar Git

```bash
sudo apt install -y git curl
```

### Instalar Bun

```bash
curl -fsSL https://bun.sh/install | bash
```

Cierra y vuelve a abrir la terminal, o ejecuta:

```bash
source ~/.bashrc
```

Verifica la instalación:

```bash
bun --version
```

> Si `bun` no aparece, asegúrate de que `~/.bun/bin` esté en tu `PATH`. Bun lo agrega automáticamente al final de `~/.bashrc`.

## 2. Clonar el proyecto

```bash
git clone <URL_DEL_REPOSITORIO> tareas-frontend
cd tareas-frontend
```

Reemplaza `<URL_DEL_REPOSITORIO>` por la URL real del repo.

## 3. Instalar dependencias del proyecto

```bash
bun install
```

Esto descarga todas las dependencias de `package.json` y actualiza `bun.lock`.

## 4. Ejecutar en modo desarrollo

```bash
bun run dev
```

Por defecto la aplicación se abre en:

```
http://localhost:8080
```

Abre esa URL en tu navegador.

### Credenciales de prueba (login simulado)

| Campo | Valor |
|-------|-------|
| Email | `admin@fastcogroup.com` |
| Contraseña | `123456` |

El login es simulado en el frontend; no se comunica con un backend de autenticación.

## 5. Scripts útiles

| Script | Descripción |
|--------|-------------|
| `bun run dev` | Servidor de desarrollo con hot reload |
| `bun run build` | Build de producción |
| `bun run build:dev` | Build de desarrollo (útil para previsualizar SSR) |
| `bun run preview` | Previsualiza el build de producción localmente |
| `bun run lint` | Ejecuta ESLint |
| `bun run format` | Formatea el código con Prettier |

## 6. Estructura relevante

```text
src/
├── lib/
│   ├── auth.tsx          # Login simulado y contexto de autenticación
│   ├── theme.tsx         # Alternador de tema claro/oscuro con cookie
│   └── todos-api.ts      # Cliente HTTP para la API de tareas
├── routes/
│   ├── __root.tsx        # Layout raíz, providers y head
│   ├── index.tsx         # Página principal: CRUD de tareas
│   └── login.tsx         # Pantalla de login
└── styles.css            # Tokens de Tailwind v4 y paleta de colores
```

## 7. Construir para producción

```bash
bun run build
```

El build genera los archivos estáticos y el servidor SSR en la carpeta `dist/`.

Para previsualizar el build localmente:

```bash
bun run preview
```

## 8. Solución de problemas comunes

### Puerto 8080 ocupado

Puedes cambiar el puerto en el archivo `vite.config.ts` o ejecutar:

```bash
bun run dev -- --port 3000
```

### Error “bun: command not found”

Asegúrate de que `~/.bun/bin` esté en tu `PATH`:

```bash
export PATH="$HOME/.bun/bin:$PATH"
```

Agrega esa línea al final de `~/.bashrc` si quieres que sea permanente.

### Cambiar la URL de la API

Edita el archivo `src/lib/todos-api.ts` y cambia la constante `BASE_URL`:

```ts
const BASE_URL = "https://tu-api.ngrok-free.dev";
```

## Notas

- El tema oscuro/claro se guarda en una cookie llamada `theme` con vigencia de 1 año.
- La paginación se calcula en el frontend como fallback cuando la API no devuelve metadata de paginación.
