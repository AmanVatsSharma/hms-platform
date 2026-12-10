
import { Injectable, OnModuleInit } from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { ConfigService } from '@hms/config';

@Injectable()
export class DatabaseConfigService implements OnModuleInit {
  constructor(
    private readonly dataSource: DataSource,
    private readonly moduleRef: ModuleRef,
    private readonly config: ConfigService,
  ) {}

  onModuleInit() {
    if (this.config.isDevelopment) {
      console.log(`[DB] Connected to ${this.config.database.host}:${this.config.database.port}/${this.config.database.database}`);
    }
  }

  get dataSourceInstance(): DataSource {
    return this.dataSource;
  }

  async getTenantConnection(hospitalId: string): Promise<DataSource> {
    return this.dataSource;
  }

  async runMigrations(): Promise<void> {
    await this.dataSource.runMigrations();
  }

  async undoLastMigration(): Promise<void> {
    const migrations = await this.dataSource.getMigrations();
    if (migrations.length > 0) {
      await this.dataSource.undoLastMigration();
    }
  }

  async clearDatabase(): Promise<void> {
    const entities = this.dataSource.entityMetadatas;
    for (const entity of entities) {
      const repo = this.dataSource.getRepository(entity.name);
      await repo.query(`TRUNCATE TABLE "${entity.tableName}" CASCADE;`);
    }
  }
}
