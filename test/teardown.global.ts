import { execSync } from 'child_process';

export default async () => {
  console.log('[global-teardown] Tearing down test database');
  try {
    execSync('npx typeorm migration:revert -d test/typeorm.config.ts', { stdio: 'ignore' });
  } catch {
    // best-effort cleanup
  }
};
