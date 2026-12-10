import { DataSource } from 'typeorm';
import { BaseRepository } from './base.repository';
import { Hospital } from '../entities/hospital.entity';

export interface HospitalRepository extends BaseRepository<Hospital> {
  findByCode(code: string): Promise<Hospital | null>;
  findByEmail(email: string): Promise<Hospital | null>;
  findActive(options?: { city?: string; state?: string }): Promise<Hospital[]>;
}

export class HospitalRepositoryImpl extends BaseRepository<Hospital> implements HospitalRepository {
  constructor(dataSource: DataSource) {
    super(dataSource, Hospital);
  }

  async findByCode(code: string): Promise<Hospital | null> {
    return this.getRepo().findOne({ where: { code, isDeleted: false } as any });
  }

  async findByEmail(email: string): Promise<Hospital | null> {
    return this.getRepo().findOne({ where: { email, isDeleted: false } as any });
  }

  async findActive(options?: { city?: string; state?: string }): Promise<Hospital[]> {
    const where: any = { isActive: true, isDeleted: false };
    if (options?.city) where.city = options.city;
    if (options?.state) where.state = options.state;
    return this.getRepo().find({ where });
  }
}
