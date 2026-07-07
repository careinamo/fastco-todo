import { execSync } from 'child_process';
import path from 'path';

export default async function setup(): Promise<void> {
  // Establecer variable de entorno para la DB de test
  process.env.DATABASE_URL = 'file:./prisma/test.db';
  process.env.NODE_ENV = 'test';

  // Ejecutar migraciones en la DB de test
  execSync('npx prisma migrate deploy', {
    cwd: path.resolve(__dirname, '..'),
    env: {
      ...process.env,
      DATABASE_URL: 'file:./prisma/test.db',
    },
  });

  console.log('\n✅ Base de datos de test configurada\n');
}
