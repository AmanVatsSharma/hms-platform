
import { Controller, Post, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { AuditService } from '../services/audit.service';
import { JwtAuthGuard } from '@hms/auth';

@ApiTags('Audit')
@ApiBearerAuth()
@Controller('audit')
@UseGuards(JwtAuthGuard)
export class AuditController {
  constructor(private readonly service: AuditService) {}

  @Post() log(@Body() dto: any) { return this.service.log(dto); }
  @Get() findAll(@Query() q: any) { return this.service.findAll(q); }
  @Get('user/:userId') findByUser(@Param('userId') userId: string, @Query() q: any) { return this.service.findByUser(userId, q); }
}
