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
  HttpCode,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from '../services/users.service';
import { CreateUserDto, UpdateUserDto, ChangePasswordDto } from '../dto';
import { JwtAuthGuard } from '@hms/auth/src/guards/jwt-auth.guard';
import { Roles, ROLES_KEY } from '@hms/auth/src/decorators/roles.decorator';
import { RolesGuard } from '@hms/auth/src/guards/roles.guard';
import { Permissions, PERMISSIONS_KEY } from '@hms/auth/src/decorators/roles.decorator';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @Permissions('users:read')
  async findAll(@Request() req: any, @Param('page') page = 1, @Param('limit') limit = 20) {
    return this.usersService.findAll(req.user.hospitalId, page, limit);
  }

  @Get(':id')
  @Permissions('users:read')
  async findOne(@Request() req: any, @Param('id') id: string) {
    return this.usersService.findOne(id, req.user.hospitalId);
  }

  @Post()
  @Permissions('users:write')
  async create(@Request() req: any, @Body() dto: CreateUserDto) {
    return this.usersService.create(req.user.hospitalId, dto);
  }

  @Patch(':id')
  @Permissions('users:write')
  async update(@Request() req: any, @Param('id') id: string, @Body() dto: UpdateUserDto) {
    return this.usersService.update(id, req.user.hospitalId, dto);
  }

  @Delete(':id')
  @Roles('HOSPITAL_ADMIN', 'SUPER_ADMIN')
  @HttpCode(200)
  async remove(@Request() req: any, @Param('id') id: string) {
    await this.usersService.softDelete(id, req.user.hospitalId);
    return { message: 'User deactivated successfully' };
  }

  @Post(':id/change-password')
  @Permissions('users:write')
  async changePassword(@Request() req: any, @Param('id') id: string, @Body() dto: ChangePasswordDto) {
    if (req.user.userId !== id && !req.user.permissions?.includes('users:write')) {
      throw new BadRequestException('You can only change your own password');
    }
    await this.usersService.changePassword(id, dto);
    return { message: 'Password changed successfully' };
  }
}
