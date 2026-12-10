export const NOTIFICATION_SENT = 'notification.sent';
export const NOTIFICATION_READ = 'notification.read';
export const NOTIFICATION_FAILED = 'notification.failed';

export interface NotificationSentEvent {
  event: typeof NOTIFICATION_SENT;
  payload: { notificationId: string; recipientId: string; channel: string; hospitalId: string };
}

export interface NotificationReadEvent {
  event: typeof NOTIFICATION_READ;
  payload: { notificationId: string; recipientId: string };
}
