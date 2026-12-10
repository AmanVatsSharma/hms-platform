import 'reflect-metadata';
import { DataSource, Repository } from 'typeorm';
import { SeedService } from '@hms/api/seeds';
import { logger } from '@hms/logging';

export async function runSeed(dataSource: DataSource): Promise<void> {
  logger.info('Running database seed...');

  try {
    const seedService = new SeedService(
      dataSource.getRepository(require('@hms/database').Hospital),
      dataSource.getRepository(require('@hms/database').Role),
      dataSource.getRepository(require('@hms/database').User),
      dataSource.getRepository(require('@hms/database').Patient),
    );
    await seedService.seedAll();
    logger.info('Seed complete!');
  } catch (error) {
    logger.error('Seed failed:', error);
    throw error;
  }
}
