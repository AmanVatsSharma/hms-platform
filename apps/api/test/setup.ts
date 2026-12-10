import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import * as TypeOrmConfig from 'typeorm';

// Re-export commonly used helpers
export { Test, TestingModule };

/**
 * Creates a NestJS testing module with a real (but isolated) PostgreSQL
 * connection pointed at the TEST_DATABASE_URL environment variable.
 *
 * Usage:
 *   const { moduleRef } = await createTestModule(AppModule, []);
 *   const service = moduleRef.get(SomeService);
 */
export async function createTestModule(
  module: any,
  imports: any[] = [],
  extraProviders: any[] = [],
): Promise<{ moduleRef: TestingModule }> {
  const testDbUrl = process.env.TEST_DATABASE_URL || process.env.DATABASE_URL;

  const moduleRef = await Test.createTestingModule({
    imports: [
      ConfigModule.forRoot({ isGlobal: true }),
      TypeOrmModule.forRoot({
        type: 'postgres',
        url: testDbUrl,
        autoLoadEntities: true,
        synchronize: true, // create tables on the fly for tests
        dropSchema: true,
        logging: false,
      }),
      module,
      ...imports,
    ],
    providers: extraProviders,
  }).compile();

  return { moduleRef };
}

/**
 * Clears all tables in the test database so each test starts clean.
 * Call in beforeEach() of integration tests.
 */
export async function clearDatabase(moduleRef: TestingModule): Promise<void> {
  const connection = moduleRef.get(TypeOrmConfig.DataSource);
  const entities = connection.entityMetadatas;

  for (const entity of entities) {
    const repo = connection.getRepository(entity.name);
    if (entity.tableName) {
      await repo.query(`TRUNCATE TABLE "${entity.tableName}" CASCADE;`);
    }
  }
}
