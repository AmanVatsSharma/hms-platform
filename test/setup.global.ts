import { execSync } from 'child_process';

export default async () => {
  const dbUrl = process.env.TEST_DATABASE_URL || 'postgresql://postgres:postgres@localhost:5433/hms_test';
  console.log('[global-setup] Setting up test database at', dbUrl);
  try {
    execSync('npx typeorm migration:run -d test/typeorm.config.ts', { stdio: 'inherit' });
    console.log('[global-setup] Test database ready');
  } catch {
    console.warn('[global-setup] Migration run skipped or failed (expected before first migration)');
  }
};
