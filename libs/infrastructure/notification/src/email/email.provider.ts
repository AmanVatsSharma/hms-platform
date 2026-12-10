/**
 * Email provider interface and common email templates
 */

import {
  NotificationChannel,
  NotificationResult,
  SendEmailDto,
} from '../dto/notification.dto.js';

/**
 * Abstract email provider interface
 */
export interface EmailProvider {
  /**
   * Provider name (e.g., 'ses', 'sendgrid', 'smtp')
   */
  readonly name: string;

  /**
   * Send a plain text email
   */
  send(dto: SendEmailDto): Promise<NotificationResult>;

  /**
   * Send a templated email
   */
  sendTemplate(templateId: string, to: string | string[], data: Record<string, unknown>): Promise<NotificationResult>;

  /**
   * Check if the provider is configured and ready
   */
  isConfigured(): boolean;
}

/**
 * Email provider configuration options
 */
export interface EmailProviderConfig {
  provider: 'smtp' | 'ses' | 'sendgrid';
  apiKey?: string;
  secretKey?: string;
  region?: string;
  fromEmail: string;
  fromName: string;
  replyTo?: string;
  smtpHost?: string;
  smtpPort?: number;
  smtpUser?: string;
  smtpPassword?: string;
  smtpSecure?: boolean;
}

/**
 * SMS provider configuration options
 */
export interface SmsProviderConfig {
  provider: 'twilio' | 'msg91' | 'exotel' | 'custom';
  apiKey?: string;
  apiSecret?: string;
  accountSid?: string;
  authToken?: string;
  fromNumber?: string;
  senderId?: string;
  baseUrl?: string;
}

/**
 * WhatsApp provider configuration options
 */
export interface WhatsAppProviderConfig {
  provider: 'twilio' | 'whatsapp-business' | 'msg91';
  apiKey?: string;
  apiSecret?: string;
  accountSid?: string;
  authToken?: string;
  fromNumber?: string;
  baseUrl?: string;
  webhookVerifyToken?: string;
}

/**
 * Pre-built email templates for HMS
 */
export const EMAIL_TEMPLATES = {
  APPOINTMENT_CONFIRMATION: 'appointment-confirmation',
  APPOINTMENT_REMINDER: 'appointment-reminder',
  APPOINTMENT_CANCELLED: 'appointment-cancelled',
  LAB_REPORT_READY: 'lab-report-ready',
  DISCHARGE_SUMMARY: 'discharge-summary',
  PRESCRIPTION_READY: 'prescription-ready',
  PASSWORD_RESET: 'password-reset',
  OTP_VERIFICATION: 'otp-verification',
  INVOICE_GENERATED: 'invoice-generated',
  WELCOME_PATIENT: 'welcome-patient',
  FEEDBACK_REQUEST: 'feedback-request',
  PAYMENT_RECEIPT: 'payment-receipt',
  INSURANCE_CLAIM_STATUS: 'insurance-claim-status',
} as const;

/**
 * Pre-built SMS templates
 */
export const SMS_TEMPLATES = {
  OTP: 'otp-verification',
  APPOINTMENT_REMINDER: 'appointment-reminder',
  APPOINTMENT_CONFIRMATION: 'appointment-confirmation',
  BILL_PAYMENT_LINK: 'bill-payment-link',
  PRESCRIPTION_READY: 'prescription-ready',
  LAB_REPORT_READY: 'lab-report-ready',
  DISCHARGE_SUMMARY_LINK: 'discharge-summary-link',
  WELCOME: 'welcome',
} as const;

/**
 * Pre-built WhatsApp templates
 */
export const WHATSAPP_TEMPLATES = {
  APPOINTMENT_CONFIRMATION: 'appointment-confirmation',
  APPOINTMENT_REMINDER: 'appointment-reminder',
  PAYMENT_RECEIPT: 'payment-receipt',
  DISCHARGE_SUMMARY: 'discharge-summary',
  FEEDBACK_REQUEST: 'feedback-request',
} as const;
