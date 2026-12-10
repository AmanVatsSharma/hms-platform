
export const DEFAULT_ROLES = ['super_admin', 'hospital_admin', 'doctor', 'nurse', 'receptionist', 'pharmacist', 'lab_technician', 'accountant', 'patient'] as const;
export const DEFAULT_PERMISSIONS = {
  super_admin: ['*'],
  hospital_admin: ['patients:read', 'patients:write', 'appointments:read', 'appointments:write', 'users:read', 'users:write', 'billing:read', 'reports:read'],
  doctor: ['patients:read', 'appointments:read', 'consultations:write', 'prescriptions:write'],
  nurse: ['patients:read', 'appointments:read', 'vitals:write'],
  receptionist: ['appointments:write', 'patients:read', 'patients:write'],
  pharmacist: ['prescriptions:read', 'pharmacy:write'],
  lab_technician: ['lab:read', 'lab:write'],
  accountant: ['billing:read', 'billing:write', 'reports:read'],
  patient: ['appointments:read', 'records:read'],
} as const;
export const DEFAULT_TIMEZONE = 'Asia/Kolkata';
export const DEFAULT_CURRENCY = 'INR';
export const DATE_FORMAT = 'DD/MM/YYYY';
export const TIME_FORMAT = '24h';
