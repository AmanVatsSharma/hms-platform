export interface NotificationService {
  sendEmail(to: string, subject: string, body: string): Promise<void>;
  sendSms(to: string, message: string): Promise<void>;
  sendPush(deviceToken: string, title: string, body: string): Promise<void>;
}
