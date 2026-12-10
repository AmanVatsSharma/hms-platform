import { Controller, Get, Put, Body, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { SettingsService } from '../services/settings.service';
import { JwtAuthGuard } from '@hms/auth';

@ApiTags('Settings')
@ApiBearerAuth()
@Controller('settings')
@UseGuards(JwtAuthGuard)
export class SettingsController {
  constructor(private readonly service: SettingsService) {}
  @Get() get(@Req() req: any) { return this.service.getSettings(req.user?.hospitalId); }
  @Put() update(@Req() req: any, @Body() data: any) { return this.service.updateSettings(req.user?.hospitalId, data); }
}
