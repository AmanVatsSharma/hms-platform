import { Injectable } from '@nestjs/common';
import { Ward, WardType } from '@hms/ward-management/src/entities/ward.entity';
import { Bed, BedType, BedStatus } from '@hms/ward-management/src/entities/bed.entity';

@Injectable()
export class WardManagementService {
  async createWard(hospitalId: string, data: Partial<Ward>) {
    return { id: 'placeholder-ward-uuid', ...data, hospitalId, totalBeds: data.totalBeds || 0, availableBeds: data.totalBeds || 0, createdAt: new Date(), updatedAt: new Date() };
  }

  async getAllWards(hospitalId: string) {
    return { data: [] as Ward[], total: 0 };
  }

  async getWard(id: string) {
    return { id, createdAt: new Date() };
  }

  async addBed(hospitalId: string, wardId: string, data: Partial<Bed>) {
    return { id: 'placeholder-bed-uuid', ...data, wardId, hospitalId, status: data.status || BedStatus.AVAILABLE, createdAt: new Date(), updatedAt: new Date() };
  }

  async assignBed(bedId: string, patientId: string) {
    return { id: bedId, patientId, status: BedStatus.OCCUPIED, assignedAt: new Date(), updatedAt: new Date() };
  }

  async dischargePatient(bedId: string) {
    return { id: bedId, status: BedStatus.AVAILABLE, patientId: undefined as unknown as string, assignedAt: undefined as unknown as Date, updatedAt: new Date() };
  }

  async getWardStats(wardId: string) {
    return {
      wardId,
      totalBeds: 10,
      occupiedBeds: 6,
      availableBeds: 4,
      occupancyRate: 60,
    };
  }

  async getAvailableBeds(hospitalId: string) {
    return { data: [] as Bed[], total: 0 };
  }
}
