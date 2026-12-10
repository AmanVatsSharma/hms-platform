
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LabOrder, LabOrderStatus } from '@hms/laboratory/src/entities/lab-order.entity';

@Injectable()
export class LaboratoryService {
  constructor(
    // @InjectRepository(LabOrder) private readonly repo: Repository<LabOrder>,
  ) {}

  async createOrder(data: any): Promise<any> {
    return { id: 'placeholder', ...data, status: LabOrderStatus.PENDING, createdAt: new Date() };
  }

  async findAll(query: any) {
    return { data: [], total: 0, page: query.page || 1, limit: query.limit || 20 };
  }

  async findById(id: string) {
    return { id, status: LabOrderStatus.PENDING, createdAt: new Date() };
  }

  async updateStatus(id: string, status: LabOrderStatus) {
    return { id, status, updatedAt: new Date() };
  }

  async uploadResult(id: string, data: any) {
    return { id, result: data.result, status: LabOrderStatus.COMPLETED, updatedAt: new Date() };
  }
}
