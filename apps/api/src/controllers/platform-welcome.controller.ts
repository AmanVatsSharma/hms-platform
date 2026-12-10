
import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('Platform')
@Controller('platform')
export class PlatformWelcomeController {
  @Get() @ApiOperation({ summary: 'Platform health check' }) getHealth() {
    return { status: 'ok', platform: 'HMS Platform', version: '1.0.0', timestamp: new Date() };
  }
}
