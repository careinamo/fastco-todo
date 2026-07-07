import { PrismaClient } from '@prisma/client';

// Cliente Prisma para tests de integración
export const testPrisma = new PrismaClient({
  datasources: {
    db: {
      url: 'file:./prisma/test.db',
    },
  },
});

// Función para limpiar la base de datos entre tests
export async function clearDatabase(): Promise<void> {
  await testPrisma.todo.deleteMany();
}

// Función para desconectar Prisma
export async function disconnectPrisma(): Promise<void> {
  await testPrisma.$disconnect();
}
