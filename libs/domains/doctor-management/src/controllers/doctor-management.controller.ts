import { Controller, Get, Post, Body, Param, Patch, Delete, Query } from '@nestjs/common';
import { DoctorManagementService } from '../services/doctor-management.service';

@Controller('doctors')
export class DoctorManagementController {
  constructor(private readonly service: DoctorManagementService) {}

  @Post()
  create(@Body() data: any) {
    return this.service.create(data);
  }

  @Get()
  findAll(@Query() query: any) {
    return this.service.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findById(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() data: any) {
    return this.service.update(id, data);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
