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

export const DEFAULT_ROLES = [
  { role: UserRole.SUPER_ADMIN, label: 'Super Admin', description: 'Full platform access' },
  { role: UserRole.HOSPITAL_ADMIN, label: 'Hospital Admin', description: 'Hospital-wide management' },
  { role: UserRole.DOCTOR, label: 'Doctor', description: 'Medical practitioner' },
  { role: UserRole.NURSE, label: 'Nurse', description: 'Nursing staff' },
  { role: UserRole.PHARMACIST, label: 'Pharmacist', description: 'Pharmacy management' },
  { role: UserRole.LAB_TECHNICIAN, label: 'Lab Technician', description: 'Laboratory operations' },
  { role: UserRole.RADIOLOGIST, label: 'Radiologist', description: 'Radiology operations' },
  { role: UserRole.RECEPTIONIST, label: 'Receptionist', description: 'Front desk operations' },
  { role: UserRole.ACCOUNTANT, label: 'Accountant', description: 'Billing and finance' },
  { role: UserRole.PATIENT, label: 'Patient', description: 'Patient portal access' },
] as const;

export const DEFAULT_PERMISSIONS = {
  [UserRole.SUPER_ADMIN]: ['*'],
  [UserRole.HOSPITAL_ADMIN]: [
    'patients:read', 'patients:write',
    'appointments:read', 'appointments:write',
    'billing:read', 'billing:write',
    'reports:read', 'users:read', 'users:write',
    'settings:read', 'settings:write',
  ],
  [UserRole.DOCTOR]: [
    'patients:read', 'patients:write',
    'appointments:read', 'appointments:write',
    'emr:read', 'emr:write',
    'lab:read', 'radiology:read',
    'prescriptions:write',
  ],
  [UserRole.NURSE]: [
    'patients:read', 'patients:write',
    'appointments:read',
    'emr:read', 'emr:write',
    'vitals:write',
  ],
  [UserRole.RECEPTIONIST]: [
    'patients:read', 'patients:write',
    'appointments:read', 'appointments:write',
  ],
  [UserRole.PHARMACIST]: ['pharmacy:read', 'pharmacy:write'],
  [UserRole.LAB_TECHNICIAN]: ['lab:read', 'lab:write'],
  [UserRole.RADIOLOGIST]: ['radiology:read', 'radiology:write'],
  [UserRole.ACCOUNTANT]: ['billing:read', 'billing:write', 'reports:read'],
  [UserRole.PATIENT]: ['appointments:read', 'emr:read', 'billing:read'],
} as const;

export const PASSWORD_MIN_LENGTH = 8;
export const JWT_EXPIRY = '15m';
export const REFRESH_TOKEN_EXPIRY = '7d';
export const MFA_ISSUER = 'HMS Platform';
export const MAX_LOGIN_ATTEMPTS = 5;
export const LOCKOUT_DURATION_MINUTES = 30;
export const SESSION_TIMEOUT_MINUTES = 60;
export const APPOINTMENT_BUFFER_MINUTES = 15;
export const DEFAULT_TIMEZONE = 'Asia/Kolkata';
