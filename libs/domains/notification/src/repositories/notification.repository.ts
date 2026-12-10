import { Injectable } from '@nestjs/common';
import { NotificationEntity, NotificationStatus } from '../entities/notification.entity';

export interface NotificationFilter {
  recipientId?: string;
  channel?: string;
  status?: NotificationStatus;
  priority?: string;
  hospitalId: string;
  limit?: number;
  offset?: number;
}

@Injectable()
export class NotificationRepository {
  async create(entity: Omit<NotificationEntity, 'id' | 'createdAt' | 'updatedAt'>): Promise<NotificationEntity> {
    throw new Error('Not implemented');
  }

  async findById(id: string, hospitalId: string): Promise<NotificationEntity | null> {
    throw new Error('Not implemented');
  }

  async findAll(filter: NotificationFilter): Promise<NotificationEntity[]> {
    throw new Error('Not implemented');
  }

  async update(id: string, hospitalId: string, data: Partial<NotificationEntity>): Promise<NotificationEntity | null> {
    throw new Error('Not implemented');
  }

  async delete(id: string, hospitalId: string): Promise<void> {
    throw new Error('Not implemented');
  }
}
