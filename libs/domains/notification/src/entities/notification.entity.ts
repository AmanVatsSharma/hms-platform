export type NotificationStatus = 'pending' | 'sent' | 'delivered' | 'failed' | 'read';

export interface NotificationEntity {
  id: string;
  recipientId: string;
  recipientType: string;
  channel: string;
  title: string;
  body: string;
  data?: Record<string, unknown>;
  priority: string;
  status: NotificationStatus;
  hospitalId: string;
  readAt?: Date;
  sentAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
