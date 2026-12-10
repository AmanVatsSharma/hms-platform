
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class PharmacyService {
  constructor(
    // @InjectRepository(Prescription) private readonly prescriptionRepo: Repository<Prescription>,
    // @InjectRepository(Drug) private readonly drugRepo: Repository<Drug>,
  ) {}

  async dispense(prescriptionId: string) {
    return { prescriptionId, dispensed: true, dispensedAt: new Date() };
  }
  async findAllDrugs(query: any) { return { data: [], total: 0, page: query.page || 1, limit: query.limit || 20 }; }
  async createDrug(data: any) { return { id: 'placeholder', ...data }; }
  async updateStock(drugId: string, data: any) { return { drugId, ...data, updatedAt: new Date() }; }
}
