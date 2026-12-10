
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RadiologyOrder, RadiologyOrderStatus } from '@hms/radiology/src/entities/radiology-order.entity';

@Injectable()
export class RadiologyService {
  constructor(
    // @InjectRepository(RadiologyOrder) private readonly repo: Repository<RadiologyOrder>,
  ) {}

  async createOrder(data: any): Promise<any> {
    return { id: 'placeholder', ...data, status: RadiologyOrderStatus.PENDING, createdAt: new Date() };
  }
  async findAll(query: any) { return { data: [], total: 0, page: query.page || 1, limit: query.limit || 20 }; }
  async findById(id: string) { return { id, status: RadiologyOrderStatus.PENDING, createdAt: new Date() }; }
  async uploadReport(id: string, data: any) { return { id, report: data.report, status: RadiologyOrderStatus.COMPLETED, updatedAt: new Date() }; }
}
