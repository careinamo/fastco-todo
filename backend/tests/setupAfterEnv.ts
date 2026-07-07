// Configuración que se ejecuta después de que el entorno de test está listo
// pero antes de cada archivo de test

// Establecer variables de entorno para los tests
process.env.DATABASE_URL = 'file:./prisma/test.db';
process.env.NODE_ENV = 'test';
process.env.PORT = '3001';

// Silenciar logs de morgan durante los tests
jest.mock('morgan', () => () => (
  _req: unknown, 
  _res: unknown, 
  next: () => void
) => next());
