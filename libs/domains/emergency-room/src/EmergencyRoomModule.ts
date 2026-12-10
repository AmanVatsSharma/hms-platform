import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EmergencyRoomService } from './services/emergency-room.service';
import { EmergencyRoomController } from './controllers/emergency-room.controller';
import { EmergencyCase } from './entities/emergency-case.entity';

@Module({
  imports: [TypeOrmModule.forFeature([EmergencyCase])],
  controllers: [EmergencyRoomController],
  providers: [EmergencyRoomService],
  exports: [EmergencyRoomService],
})
export class EmergencyRoomModule {}
