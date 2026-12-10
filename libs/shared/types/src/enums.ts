export enum UserRole {
  SUPER_ADMIN = 'super_admin',
  HOSPITAL_ADMIN = 'hospital_admin',
  DOCTOR = 'doctor',
  NURSE = 'nurse',
  PHARMACIST = 'pharmacist',
  LAB_TECHNICIAN = 'lab_technician',
  RADIOLOGIST = 'radiologist',
  RECEPTIONIST = 'receptionist',
  ACCOUNTANT = 'accountant',
  PATIENT = 'patient',
}

export enum AppointmentStatus {
  SCHEDULED = 'scheduled',
  CONFIRMED = 'confirmed',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  NO_SHOW = 'no_show',
}

export enum InvoiceStatus {
  DRAFT = 'draft',
  PENDING = 'pending',
  PARTIALLY_PAID = 'partially_paid',
  PAID = 'paid',
  OVERDUE = 'overdue',
  CANCELLED = 'cancelled',
  REFUNDED = 'refunded',
}

export enum PaymentStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
  REFUNDED = 'refunded',
}

export enum PaymentMethod {
  CASH = 'cash',
  CARD = 'card',
  UPI = 'upi',
  NET_BANKING = 'net_banking',
  INSURANCE = 'insurance',
  WALLET = 'wallet',
}

export enum Gender {
  MALE = 'male',
  FEMALE = 'female',
  OTHER = 'other',
}

export enum BloodType {
  A_POSITIVE = 'A+',
  A_NEGATIVE = 'A-',
  B_POSITIVE = 'B+',
  B_NEGATIVE = 'B-',
  AB_POSITIVE = 'AB+',
  AB_NEGATIVE = 'AB-',
  O_POSITIVE = 'O+',
  O_NEGATIVE = 'O-',
}

export enum VisitType {
  OUTPATIENT = 'outpatient',
  INPATIENT = 'inpatient',
  EMERGENCY = 'emergency',
  TELEMEDICINE = 'telemedicine',
}

export enum OrderStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum LabTestStatus {
  ORDERED = 'ordered',
  SAMPLE_COLLECTED = 'sample_collected',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum RadiologyStatus {
  ORDERED = 'ordered',
  SCHEDULED = 'scheduled',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum NotificationChannel {
  EMAIL = 'email',
  SMS = 'sms',
  PUSH = 'push',
  IN_APP = 'in_app',
}

export enum SubscriptionTier {
  STARTER = 'starter',
  PROFESSIONAL = 'professional',
  ENTERPRISE = 'enterprise',
  HOSPITAL_NETWORK = 'hospital_network',
}

export enum BedType {
  GENERAL = 'general',
  OXYGEN = 'oxygen',
  VENTILATOR = 'ventilator',
  ISOLATION = 'isolation',
}

export enum BedStatus {
  AVAILABLE = 'available',
  OCCUPIED = 'occupied',
  RESERVED = 'reserved',
  MAINTENANCE = 'maintenance',
}

export enum TriageLevel {
  RESUSCITATION = 'resuscitation',
  EMERGENT = 'emergent',
  URGENT = 'urgent',
  LESS_URGENT = 'less_urgent',
  NON_URGENT = 'non_urgent',
}

export enum WardType {
  GENERAL = 'general',
  ICU = 'icu',
  CCU = 'ccu',
  NICU = 'nicu',
  PICU = 'picu',
  OPERATION_THEATER = 'operation_theater',
  RECOVERY = 'recovery',
}

export enum ReportFormat {
  PDF = 'pdf',
  EXCEL = 'excel',
  CSV = 'csv',
  JSON = 'json',
}

export enum ReportType {
  PATIENT_REPORT = 'patient_report',
  FINANCIAL_REPORT = 'financial_report',
  APPOINTMENT_REPORT = 'appointment_report',
  INVENTORY_REPORT = 'inventory_report',
  LAB_REPORT = 'lab_report',
  CUSTOM = 'custom',
}

export enum DocumentType {
  PRESCRIPTION = 'prescription',
  LAB_REPORT = 'lab_report',
  RADIOLOGY_REPORT = 'radiology_report',
  DISCHARGE_SUMMARY = 'discharge_summary',
  INSURANCE = 'insurance',
  IDENTITY = 'identity',
  MEDICAL_HISTORY = 'medical_history',
  OTHER = 'other',
}
