# Imagen base de Node.js para desarrollo
FROM node:20-alpine

# Instalar Bun para tener ambas herramientas disponibles
RUN npm install -g bun

WORKDIR /app

# Copiar archivos de dependencias
COPY package.json bun.lock ./

# Instalar dependencias con bun
RUN bun install --frozen-lockfile

# Copiar el resto del código
COPY . .

# Exponer puerto
EXPOSE 8080

# Ejecutar con Node (más estable que Bun runtime en Docker)
CMD ["npx", "vite", "dev", "--host", "0.0.0.0", "--port", "8080"]
