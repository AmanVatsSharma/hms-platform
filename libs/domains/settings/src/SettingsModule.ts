import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SettingsService } from './services/settings.service';
import { SettingsController } from './controllers/settings.controller';
import { HospitalSettings } from './entities/hospital-settings.entity';

@Module({
  imports: [TypeOrmModule.forFeature([HospitalSettings])],
  controllers: [SettingsController],
  providers: [SettingsService],
  exports: [SettingsService],
})
export class SettingsModule {}
