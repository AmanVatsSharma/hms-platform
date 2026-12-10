import { Controller, Get, Post, Body, Param, Patch, Delete, Query } from '@nestjs/common';
import { HrService } from '../services/hr.service';

@Controller('employees')
export class HrController {
  constructor(private readonly service: HrService) {}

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
  terminate(@Param('id') id: string) {
    return this.service.terminate(id);
  }
}
