
import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { TenantsService } from '../services/tenants.service';
import { AuthGuard } from '@nestjs/passport';

@ApiTags('Tenants')
@Controller('tenants')
export class TenantsController {
  constructor(private readonly tenantsService: TenantsService) {}

  @Get()
  @UseGuards(AuthGuard('jwt'))
  async findAll(@Req() req: any) {
    const tenantId = req.user?.tenantId;
    if (!tenantId) throw new Error('Unauthorized');
    return this.tenantsService.getTenantById(tenantId);
  }

  @Get(':id')
  @UseGuards(AuthGuard('jwt'))
  async findOne(@Param('id') id: string) {
    return this.tenantsService.getTenantById(id);
  }

  @Post()
  async create(@Body() data: any) {
    return this.tenantsService.createTenant(data);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.tenantsService.deleteTenant(id);
  }
}
