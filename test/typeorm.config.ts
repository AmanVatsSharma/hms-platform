import { DataSource } from 'typeorm';
import { Hospital, Role, User, Patient } from '@hms/database/src/entities';

export default new DataSource({
  type: 'postgres',
  host: process.env.TEST_DATABASE_HOST || process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.TEST_DATABASE_PORT || process.env.DATABASE_PORT || '5433', 10),
  username: process.env.TEST_DATABASE_USERNAME || process.env.DATABASE_USERNAME || 'postgres',
  password: process.env.TEST_DATABASE_PASSWORD || process.env.DATABASE_PASSWORD || 'postgres',
  database: process.env.TEST_DATABASE_NAME || 'hms_test',
  entities: [Hospital, Role, User, Patient],
  synchronize: true,
  logging: false,
});
