# Stage 1: Builder
FROM node:20-alpine AS builder

# Instalar OpenSSL (requerido por Prisma en Alpine)
RUN apk add --no-cache openssl

WORKDIR /app

# Copiar archivos de dependencias
COPY package*.json ./
COPY prisma ./prisma/

# Instalar todas las dependencias (incluyendo devDependencies para tsc)
RUN npm ci

# Copiar el código fuente
COPY tsconfig.json ./
COPY src ./src/

# Generar cliente Prisma y compilar TypeScript
RUN npx prisma generate
RUN npm run build

# Stage 2: Production
FROM node:20-alpine AS production

# Instalar OpenSSL (requerido por Prisma en Alpine)
RUN apk add --no-cache openssl

# Crear usuario sin privilegios
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

WORKDIR /app

# Copiar archivos de dependencias
COPY package*.json ./
COPY prisma ./prisma/

# Instalar solo dependencias de producción
RUN npm ci --only=production

# Generar cliente Prisma en producción
RUN npx prisma generate

# Copiar archivos compilados desde builder
COPY --from=builder /app/dist ./dist

# Cambiar propietario de los archivos
RUN chown -R nodejs:nodejs /app

# Cambiar a usuario sin privilegios
USER nodejs

# Exponer puerto
EXPOSE 3000

# Comando de inicio: migrar, sembrar datos y ejecutar
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/seed.js && node dist/server.js"]
