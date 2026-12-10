import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RolesService } from '../services/roles.service';
import { CreateRoleDto, UpdateRoleDto } from '../dto';
import { JwtAuthGuard } from '@hms/auth/src/guards/jwt-auth.guard';
import { Roles, ROLES_KEY } from '@hms/auth/src/decorators/roles.decorator';
import { RolesGuard } from '@hms/auth/src/guards/roles.guard';
import { Permissions, PERMISSIONS_KEY } from '@hms/auth/src/decorators/roles.decorator';

@ApiTags('Roles')
@ApiBearerAuth()
@Controller('roles')
@UseGuards(JwtAuthGuard, RolesGuard)
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Get()
  @Permissions('users:read')
  async findAll(@Request() req: any) {
    return this.rolesService.findAll(req.user.hospitalId);
  }

  @Get('system')
  @Permissions('users:read')
  async findSystemRoles(@Request() req: any) {
    return this.rolesService.findSystemRoles();
  }

  @Get(':id')
  @Permissions('users:read')
  async findOne(@Param('id') id: string) {
    return this.rolesService.findOne(id);
  }

  @Post()
  @Roles('HOSPITAL_ADMIN', 'SUPER_ADMIN')
  async create(@Request() req: any, @Body() dto: CreateRoleDto) {
    return this.rolesService.create(req.user.hospitalId, dto);
  }

  @Patch(':id')
  @Permissions('users:write')
  async update(@Param('id') id: string, @Body() dto: UpdateRoleDto) {
    return this.rolesService.update(id, dto);
  }

  @Delete(':id')
  @Roles('SUPER_ADMIN')
  async remove(@Param('id') id: string) {
    await this.rolesService.remove(id);
    return { message: 'Role deleted successfully' };
  }
}
