import { Injectable } from '@nestjs/common';

@Injectable()
export class AnalyticsService {
  async trackEvent(hospitalId: string, eventType: string, payload: Record<string, any>) {
    return { id: 'placeholder', hospitalId, eventType, payload, createdAt: new Date() };
  }
  async getMetrics(hospitalId: string, query: any) {
    return { totalEvents: 0, uniqueUsers: 0, topEvents: [] };
  }
}
