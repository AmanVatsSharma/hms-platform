
export const USER_ROLES = {
  SUPER_ADMIN: 'super_admin',
  HOSPITAL_ADMIN: 'hospital_admin',
  DOCTOR: 'doctor',
  NURSE: 'nurse',
  RECEPTIONIST: 'receptionist',
  PHARMACIST: 'pharmacist',
  LAB_TECHNICIAN: 'lab_technician',
  RADIOLOGIST: 'radiologist',
  BILLING_STAFF: 'billing_staff',
  PATIENT: 'patient',
} as const;

export const APPOINTMENT_STATUS = {
  SCHEDULED: 'scheduled',
  CONFIRMED: 'confirmed',
  CHECKED_IN: 'checked_in',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  NO_SHOW: 'no_show',
} as const;

export const BILLING_STATUS = {
  DRAFT: 'draft',
  PENDING: 'pending',
  PAID: 'paid',
  PARTIALLY_PAID: 'partially_paid',
  OVERDUE: 'overdue',
  CANCELLED: 'cancelled',
  REFUNDED: 'refunded',
} as const;

export const PAYMENT_METHODS = {
  CASH: 'cash',
  CARD: 'card',
  UPI: 'upi',
  NET_BANKING: 'net_banking',
  WALLET: 'wallet',
  INSURANCE: 'insurance',
} as const;

export const PRIORITY_LEVELS = {
  ROUTINE: 'routine',
  URGENT: 'urgent',
  STAT: 'stat',
  EMERGENCY: 'emergency',
} as const;

export const GENDERS = {
  MALE: 'male',
  FEMALE: 'female',
  OTHER: 'other',
  UNKNOWN: 'unknown',
} as const;

export const BLOOD_GROUPS = ['A+','A-','B+','B-','AB+','AB-','O+','O-'] as const;

export const CURRENCIES = {
  INR: { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  USD: { code: 'USD', symbol: '$', name: 'US Dollar' },
} as const;

export const DEFAULT_PAGINATION = { page: 1, limit: 20, maxLimit: 100 } as const;
export const DEFAULT_APPOINTMENT_DURATION = 30;
export const DEFAULT_TOKEN_EXPIRY = 7;

export const HTTP_STATUS = {
  OK: 200, CREATED: 201, NO_CONTENT: 204,
  BAD_REQUEST: 400, UNAUTHORIZED: 401, FORBIDDEN: 403,
  NOT_FOUND: 404, CONFLICT: 409, UNPROCESSABLE: 422,
  INTERNAL: 500, SERVICE_UNAVAILABLE: 503,
} as const;

export const AUDIT_ACTIONS = {
  CREATE: 'create', UPDATE: 'update', DELETE: 'delete', VIEW: 'view',
  EXPORT: 'export', LOGIN: 'login', LOGOUT: 'logout',
  ASSIGN: 'assign', DISPENSE: 'dispense',
} as const;

export const FILE_UPLOAD = {
  MAX_SIZE: 10 * 1024 * 1024,
  ALLOWED_IMAGE_TYPES: ['image/jpeg','image/png','image/webp'],
  ALLOWED_DOC_TYPES: ['application/pdf','image/jpeg','image/png'],
  ALLOWED_DICOM_TYPES: ['application/dicom'],
} as const;

export const RESERVED_ROUTES = ['/health','/metrics','/api/v1/auth/login','/api/v1/auth/register'] as const;
