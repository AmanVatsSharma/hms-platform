/**
 * Notification DTOs
 */

export enum NotificationChannel {
  EMAIL = 'email',
  SMS = 'sms',
  WHATSAPP = 'whatsapp',
  PUSH = 'push',
  IN_APP = 'in_app',
}

export enum NotificationPriority {
  LOW = 'low',
  NORMAL = 'normal',
  HIGH = 'high',
  URGENT = 'urgent',
}

export enum NotificationStatus {
  PENDING = 'pending',
  QUEUED = 'queued',
  SENT = 'sent',
  DELIVERED = 'delivered',
  FAILED = 'failed',
  BOUNCED = 'bounced',
}

export interface SendNotificationDto {
  to: string | string[];
  subject?: string;
  body: string;
  channel: NotificationChannel;
  priority?: NotificationPriority;
  metadata?: Record<string, unknown>;
  scheduledAt?: string;
}

export interface SendEmailDto {
  to: string | string[];
  cc?: string | string[];
  bcc?: string | string[];
  subject: string;
  body: string;
  htmlBody?: string;
  attachments?: { filename: string; content: Buffer; contentType?: string }[];
  replyTo?: string;
}

export interface SendSmsDto {
  to: string;
  message: string;
  senderId?: string;
  templateId?: string;
  templateData?: Record<string, string>;
}

export interface SendWhatsAppDto {
  to: string;
  message: string;
  mediaUrl?: string;
  buttons?: Array<{ type: 'reply' | 'url'; text: string; value?: string }>;
  templateName?: string;
  templateData?: Record<string, string>;
}

export interface NotificationResult {
  success: boolean;
  channel: NotificationChannel;
  provider: string;
  messageId?: string;
  error?: string;
  deliveredAt?: string;
}

export interface NotificationTemplate {
  id: string;
  name: string;
  channel: NotificationChannel;
  subject?: string;
  body: string;
  htmlBody?: string;
  variables: string[];
  isActive: boolean;
}
