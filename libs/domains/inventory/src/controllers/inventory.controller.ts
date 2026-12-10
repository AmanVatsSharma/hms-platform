
import { Controller, Post, Get, Patch, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { InventoryService } from '../services/inventory.service';
import { JwtAuthGuard } from '@hms/auth';

@ApiTags('Inventory')
@ApiBearerAuth()
@Controller('inventory')
@UseGuards(JwtAuthGuard)
export class InventoryController {
  constructor(private readonly service: InventoryService) {}

  @Post('items') createItem(@Body() dto: any) { return this.service.createItem(dto); }
  @Get('items') items(@Query() q: any) { return this.service.findAllItems(q); }
  @Patch('items/:id/stock') updateStock(@Param('id') id: string, @Body() dto: any) { return this.service.updateStock(id, dto); }
  @Post('vendors') createVendor(@Body() dto: any) { return this.service.createVendor(dto); }
}
