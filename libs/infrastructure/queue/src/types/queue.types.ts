/**
 * Shared queue types and constants
 */

export type JobStatus = 'waiting' | 'active' | 'completed' | 'failed' | 'delayed' | 'paused';

export interface QueueJob<T = unknown> {
  id: string;
  name: string;
  data: T;
  status: JobStatus;
  progress: number;
  attempts: number;
  maxAttempts: number;
  createdAt: Date;
  processedAt?: Date;
  finishedAt?: Date;
  failedReason?: string;
}

export interface QueueOptions {
  concurrency?: number;
  attempts?: number;
  backoff?: {
    type: 'fixed' | 'exponential';
    delay: number;
  };
  removeOnComplete?: boolean | { count: number; age: number };
  removeOnFail?: boolean | { count: number; age: number };
}

export const QUEUE_NAMES = {
  NOTIFICATION: 'notification',
  LAB_REPORT: 'lab-report',
  PHARMACY: 'pharmacy',
  REPORT_GENERATION: 'report-generation',
  FILE_PROCESSING: 'file-processing',
  EMAIL: 'email',
  SMS: 'sms',
  CLEANUP: 'cleanup',
} as const;

export const QUEUE_JOBS = {
  SEND_EMAIL: 'send-email',
  SEND_SMS: 'send-sms',
  SEND_WHATSAPP: 'send-whatsapp',
  GENERATE_LAB_REPORT: 'generate-lab-report',
  GENERATE_INVOICE: 'generate-invoice',
  GENERATE_DISCHARGE_SUMMARY: 'generate-discharge-summary',
  PROCESS_IMAGE: 'process-image',
  PROCESS_DICOM: 'process-dicom',
  SEND_APPOINTMENT_REMINDER: 'send-appointment-reminder',
  CLEANUP_OLD_RECORDS: 'cleanup-old-records',
  SYNC_INVENTORY: 'sync-inventory',
} as const;
