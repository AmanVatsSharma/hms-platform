
import { Controller, Post, Get, Patch, Param, Body, Query, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { BillingService } from '../services/billing.service';
import { JwtAuthGuard } from '@hms/auth';

@ApiTags('Billing')
@ApiBearerAuth()
@Controller('billing')
@UseGuards(JwtAuthGuard)
export class BillingController {
  constructor(private readonly service: BillingService) {}

  @Post('invoices') createInvoice(@Body() dto: any, @Req() req: any) {
    return this.service.createInvoice(req.hospitalId, dto.patientId, dto.items);
  }
  @Get('invoices') invoices(@Query() q: any, @Req() req: any) {
    return this.service.findAll({ patientId: q.patientId, status: q.status, dateFrom: q.dateFrom, dateTo: q.dateTo, page: q.page ? parseInt(q.page) : 1, limit: q.limit ? parseInt(q.limit) : 20 }, req.hospitalId);
  }
  @Get('invoices/:id') findOne(@Param('id') id: string, @Req() req: any) {
    return this.service.findById(id, req.hospitalId);
  }
  @Post('invoices/:id/payment') payment(@Param('id') id: string, @Body() dto: any, @Req() req: any) {
    return this.service.markAsPaid(id, req.hospitalId, dto.method, dto.transactionId, dto.amount);
  }
  @Post('invoices/:id/refund') refund(@Param('id') id: string, @Body() dto: any, @Req() req: any) {
    return this.service.refund(id, req.hospitalId, dto.amount);
  }
}
