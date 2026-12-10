import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@hms/config';
import { SeedService } from '@hms/api/seeds';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        ...config.database,
        type: 'postgres',
        entities: [__dirname + '/../../**/*.entity{.ts,.js}'],
        synchronize: false,
        logging: config.isDevelopment,
      }),
      inject: [ConfigService],
    }),
  ],
  providers: [SeedService],
  exports: [SeedService],
})
export class DatabaseModule {}
