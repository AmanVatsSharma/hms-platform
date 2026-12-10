
import { Controller, Post, Get, Patch, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { PharmacyService } from '../services/pharmacy.service';
import { JwtAuthGuard } from '@hms/auth';

@ApiTags('Pharmacy')
@ApiBearerAuth()
@Controller('pharmacy')
@UseGuards(JwtAuthGuard)
export class PharmacyController {
  constructor(private readonly service: PharmacyService) {}

  @Post('dispense') dispense(@Body() dto: any) { return this.service.dispense(dto.prescriptionId); }
  @Get('drugs') drugs(@Query() q: any) { return this.service.findAllDrugs(q); }
  @Post('drugs') createDrug(@Body() dto: any) { return this.service.createDrug(dto); }
  @Patch('drugs/:id/stock') updateStock(@Param('id') id: string, @Body() dto: any) { return this.service.updateStock(id, dto); }
}
