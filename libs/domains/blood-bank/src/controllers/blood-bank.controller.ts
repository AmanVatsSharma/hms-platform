import { Controller, Post, Get, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { BloodBankService } from '../services/blood-bank.service';
import { BloodType } from '@hms/blood-bank/src/entities/blood-inventory.entity';
import { CreateBloodDonorDto, AddBloodUnitsDto, IssueBloodUnitsDto } from '../dto/blood-bank.dto';
import { JwtAuthGuard } from '@hms/auth';

@ApiTags('Blood Bank')
@ApiBearerAuth()
@Controller('blood-bank')
@UseGuards(JwtAuthGuard)
export class BloodBankController {
  constructor(private readonly service: BloodBankService) {}

  @Post('donors/register')
  @ApiOperation({ summary: 'Register a new blood donor' })
  registerDonor(@Body() dto: CreateBloodDonorDto) {
    return this.service.registerDonor(dto);
  }

  @Get('donors')
  @ApiOperation({ summary: 'List all registered donors' })
  @ApiQuery({ name: 'hospitalId', required: false })
  getAllDonors(@Query('hospitalId') hospitalId: string) {
    return this.service.getAllDonors(hospitalId);
  }

  @Get('donors/search')
  @ApiOperation({ summary: 'Search donors by blood type' })
  @ApiQuery({ name: 'hospitalId', required: false })
  @ApiQuery({ name: 'bloodType', enum: BloodType })
  searchDonorsByBloodType(@Query('hospitalId') hospitalId: string, @Query('bloodType') bloodType: BloodType) {
    return this.service.searchDonorsByBloodType(hospitalId, bloodType);
  }

  @Post('inventory/add')
  @ApiOperation({ summary: 'Add blood units to inventory' })
  addBloodUnits(@Body() dto: AddBloodUnitsDto) {
    return this.service.addBloodUnits(dto.hospitalId || 'default-hospital', dto);
  }

  @Post('inventory/issue')
  @ApiOperation({ summary: 'Issue blood units from inventory' })
  issueBloodUnits(@Body() dto: IssueBloodUnitsDto) {
    return this.service.issueBloodUnits(dto.hospitalId || 'default-hospital', dto);
  }

  @Get('inventory')
  @ApiOperation({ summary: 'View blood inventory' })
  getInventory(@Query('hospitalId') hospitalId: string) {
    return this.service.getInventory(hospitalId);
  }

  @Get('inventory/alerts')
  @ApiOperation({ summary: 'Get low stock alerts' })
  @ApiQuery({ name: 'hospitalId', required: false })
  @ApiQuery({ name: 'threshold', required: false, type: Number })
  getLowStockAlerts(@Query('hospitalId') hospitalId: string, @Query('threshold') threshold?: number) {
    return this.service.getLowStockAlerts(hospitalId, threshold);
  }
}
