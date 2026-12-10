
import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Hospital } from '@hms/tenant-management/src/entities/hospital.entity';
import { TenantManagementService } from '@hms/tenant-management/src/services/tenant-management.service';

@Injectable()
export class TenantsService {
  constructor(
    @InjectRepository(Hospital) private readonly hospitalRepo: Repository<Hospital>,
    private readonly tenantManagementService: TenantManagementService,
  ) {}

  async createTenant(data: Partial<Hospital>) {
    return this.tenantManagementService.create(data);
  }

  async getTenants() {
    return this.tenantManagementService.findAll({ page: 1, limit: 100 });
  }

  async getTenantById(id: string) {
    return this.tenantManagementService.findById(id);
  }

  async deleteTenant(id: string) {
    return this.tenantManagementService.delete(id);
  }

  async getTenantStats(hospitalId: string) {
    return this.tenantManagementService.getStats(hospitalId);
  }
}
