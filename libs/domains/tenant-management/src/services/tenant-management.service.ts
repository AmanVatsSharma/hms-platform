import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Hospital } from '@hms/tenant-management/src/entities/hospital.entity';
import { HospitalSettings } from '@hms/settings/src/entities/hospital-settings.entity';

@Injectable()
export class TenantManagementService {
  constructor(
    @InjectRepository(Hospital) private readonly hospitalRepo: Repository<Hospital>,
    @InjectRepository(HospitalSettings) private readonly settingsRepo: Repository<HospitalSettings>,
  ) {}

  async create(data: Partial<Hospital>) {
    const hospital = this.hospitalRepo.create(data);
    hospital.subdomain = data.subdomain || `hosp-${Date.now()}`;
    const saved = await this.hospitalRepo.save(hospital);
    await this.settingsRepo.save({ hospitalId: saved.id, createdBy: data.createdBy });
    return saved;
  }

  async findAll(query: { page: number; limit: number; search?: string }) {
    const qb = this.hospitalRepo.createQueryBuilder('h');
    if (query.search) qb.andWhere('h.name ILIKE :search', { search: `%${query.search}%` });
    const [data, total] = await qb.skip((query.page - 1) * query.limit).take(query.limit).getManyAndCount();
    return { data, total, page: query.page, limit: query.limit };
  }

  async findById(id: string) {
    return this.hospitalRepo.findOne({ where: { id } });
  }

  async update(id: string, data: Partial<Hospital>) {
    await this.hospitalRepo.update(id, data);
    return this.findById(id);
  }

  async delete(id: string) {
    await this.hospitalRepo.softDelete(id);
    return { id, deletedAt: new Date() };
  }

  async getStats(hospitalId: string) {
    return { hospitalId, totalPatients: 0, totalDoctors: 0, totalAppointmentsToday: 0, totalRevenueThisMonth: 0 };
  }
}
