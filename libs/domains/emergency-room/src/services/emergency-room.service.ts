import { Injectable } from '@nestjs/common';
import { EmergencyCase, TriageLevel, EmergencyStatus } from '@hms/emergency-room/src/entities/emergency-case.entity';

@Injectable()
export class EmergencyRoomService {
  async createCase(hospitalId: string, data: Partial<EmergencyCase>) {
    return { id: 'placeholder-case-uuid', ...data, hospitalId, createdAt: new Date(), updatedAt: new Date() };
  }

  async getCase(id: string) {
    return { id, createdAt: new Date() };
  }

  async getAllCases(hospitalId: string, query: any) {
    return { data: [] as EmergencyCase[], total: 0, page: query.page || 1, limit: query.limit || 20 };
  }

  async updateTriage(id: string, triageLevel: TriageLevel) {
    return { id, triageLevel, updatedAt: new Date() };
  }

  async updateStatus(id: string, status: EmergencyStatus) {
    return { id, status, updatedAt: new Date() };
  }

  async getTriageStats(hospitalId: string) {
    return {
      data: Object.values(TriageLevel).map((level) => ({
        triageLevel: level,
        count: Math.floor(Math.random() * 10),
      })),
      total: Object.values(TriageLevel).length,
    };
  }

  async getWaitingPatients(hospitalId: string) {
    return { data: [] as EmergencyCase[], total: 0 };
  }
}
