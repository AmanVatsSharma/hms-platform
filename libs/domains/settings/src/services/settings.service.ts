import { Injectable } from '@nestjs/common';

@Injectable()
export class SettingsService {
  async getSettings(hospitalId: string) {
    return { hospitalId, features: {}, branding: {} };
  }
  async updateSettings(hospitalId: string, data: any) {
    return { hospitalId, ...data, updatedAt: new Date() };
  }
}
