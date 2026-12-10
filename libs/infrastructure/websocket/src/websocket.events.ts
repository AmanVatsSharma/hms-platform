/**
 * WebSocket events for HMS
 */

export enum WsEvent {
  // Patient events
  PATIENT_ADMITTED = 'patient.admitted',
  PATIENT_DISCHARGED = 'patient.discharged',
  PATIENT_TRANSFERRED = 'patient.transferred',

  // Vitals
  VITALS_UPDATE = 'vitals.update',
  VITALS_CRITICAL = 'vitals.critical',

  // Appointment events
  APPOINTMENT_CREATED = 'appointment.created',
  APPOINTMENT_CANCELLED = 'appointment.cancelled',
  APPOINTMENT_STARTED = 'appointment.started',

  // Lab events
  LAB_REPORT_READY = 'lab.report.ready',
  LAB_SAMPLE_COLLECTED = 'lab.sample.collected',

  // Pharmacy
  PRESCRIPTION_DISPENSED = 'pharmacy.dispensed',
  MEDICINE_STOCK_LOW = 'pharmacy.stock_low',

  // Bed management
  BED_ASSIGNED = 'bed.assigned',
  BED_VACATED = 'bed.vacated',
  BED_BLOCKED = 'bed.blocked',

  // Notifications
  NOTIFICATION = 'notification',
  ALERT_CRITICAL = 'alert.critical',

  // System
  SYSTEM_ALERT = 'system.alert',
  USER_ONLINE = 'user.online',
  USER_OFFLINE = 'user.offline',
}

export enum WsRoom {
  HOSPITAL = 'hospital',
  DEPARTMENT = 'department',
  WARD = 'ward',
  USER = 'user',
}

export interface WsMessage<T = unknown> {
  event: WsEvent;
  data: T;
  timestamp: string;
  hospitalId?: string;
  senderId?: string;
}
