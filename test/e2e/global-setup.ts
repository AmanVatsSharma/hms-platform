/**
 * Global setup for e2e / integration tests.
 *
 * Spins up a fresh test database (Docker) and exports its
 * connection string as TEST_DATABASE_URL so every test worker
 * can use it.
 */

const { execSync } = require('child_process');
const { randomUUID } = require('crypto');

module.exports = async () => {
  const testDbName = `hms_test_${randomUUID().replace(/-/g, '').slice(0, 8)}`;
  const dbUser = process.env.DATABASE_USERNAME || 'postgres';
  const dbPass = process.env.DATABASE_PASSWORD || 'postgres';
  const dbHost = process.env.DATABASE_HOST || 'localhost';
  const dbPort = process.env.DATABASE_PORT || 5432;

  console.log(`[global-setup] Creating test database: ${testDbName}`);

  // Create the database via psql
  execSync(
    `PGPASSWORD="${dbPass}" psql -h ${dbHost} -p ${dbPort} -U ${dbUser} -c "CREATE DATABASE \\"${testDbName}\\" WITH ENCODING 'UTF8';"`,
    { stdio: 'inherit', env: { ...process.env, PGPASSWORD: dbPass } },
  );

  process.env.TEST_DATABASE_URL =
    `postgresql://${dbUser}:${dbPass}@${dbHost}:${dbPort}/${testDbName}`;

  console.log(`[global-setup] Test database ready: ${testDbName}`);
};
