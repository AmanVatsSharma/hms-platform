/**
 * Global teardown for e2e / integration tests.
 *
 * Drops the test database so no residue is left behind.
 */

const { execSync } = process.env.TEST_DATABASE_URL
  ? require('child_process')
  : { execSync: () => {} };

module.exports = async () => {
  if (!process.env.TEST_DATABASE_URL) return;

  const url = new URL(process.env.TEST_DATABASE_URL);
  const dbName = url.pathname.replace(/^\//, '');
  const dbUser = url.username || process.env.DATABASE_USERNAME || 'postgres';
  const dbPass = url.password || process.env.DATABASE_PASSWORD || 'postgres';
  const dbHost = url.hostname || process.env.DATABASE_HOST || 'localhost';
  const dbPort = url.port || process.env.DATABASE_PORT || '5432';

  console.log(`[global-teardown] Dropping test database: ${dbName}`);

  try {
    execSync(
      `PGPASSWORD="${dbPass}" psql -h ${dbHost} -p ${dbPort} -U ${dbUser} -c "DROP DATABASE \\"${dbName}\\" WITH (FORCE);"`,
      { stdio: 'inherit' },
    );
  } catch {
    // Best-effort teardown — do not fail the test run
    console.log(`[global-teardown] Could not drop database ${dbName} (may already be gone).`);
  }

  console.log('[global-teardown] Done.');
};
