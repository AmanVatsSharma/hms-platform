import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InventoryService } from './services/inventory.service';
import { InventoryController } from './controllers/inventory.controller';
import { InventoryItem } from './entities/inventory-item.entity';
import { InventoryStock } from '@hms/database';

@Module({
  imports: [TypeOrmModule.forFeature([InventoryItem, InventoryStock])],
  controllers: [InventoryController],
  providers: [InventoryService],
  exports: [InventoryService],
})
export class InventoryModule {}
