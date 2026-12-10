
import { Injectable } from '@nestjs/common';

export interface AuditLogResult {
  id: string;
  hospitalId: string;
  userId: string;
  action: string;
  entity: string;
  entityId: string;
  oldValues: Record<string, any>;
  newValues: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
  createdAt: Date;
}

@Injectable()
export class AuditService {
  async log(data: Partial<AuditLogResult>): Promise<AuditLogResult> {
    return {
      id: 'placeholder',
      hospitalId: data.hospitalId || '',
      userId: data.userId || '',
      action: data.action || 'create',
      entity: data.entity || '',
      entityId: data.entityId || '',
      oldValues: data.oldValues || {},
      newValues: data.newValues || {},
      ipAddress: data.ipAddress,
      userAgent: data.userAgent,
      createdAt: new Date(),
    };
  }
  async findAll(query: any) { return { data: [], total: 0, page: query.page || 1, limit: query.limit || 20 }; }
  async findByUser(userId: string, query: any) { return { data: [], total: 0, page: query.page || 1, limit: query.limit || 20 }; }
}
