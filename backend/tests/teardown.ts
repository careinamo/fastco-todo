import { unlinkSync, existsSync } from 'fs';
import path from 'path';

export default async function teardown(): Promise<void> {
  // Eliminar la base de datos de test
  const testDbPath = path.resolve(__dirname, '..', 'prisma', 'test.db');
  const testDbJournalPath = `${testDbPath}-journal`;

  if (existsSync(testDbPath)) {
    unlinkSync(testDbPath);
  }

  if (existsSync(testDbJournalPath)) {
    unlinkSync(testDbJournalPath);
  }

  console.log('\n🧹 Base de datos de test eliminada\n');
}
