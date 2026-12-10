import type { Patient, PatientStatus, Sex } from '@/lib/api/types';

/** Fixed "now" for mock data so server and client renders agree. */
export const MOCK_NOW = '2026-12-10T09:42:00+05:30';

type Row = [
  name: string,
  age: number,
  sex: Sex,
  phone: string,
  department: string,
  doctor: string,
  status: PatientStatus,
  lastVisit: string,
  allergies: string[],
  conditions: string[],
];

const ROWS: Row[] = [
  ['Ananya Iyer', 34, 'F', '+919820145512', 'General Medicine', 'Dr. Rohan Mehta', 'in-consultation', '2026-12-10T09:20:00+05:30', ['Penicillin'], ['Hypothyroidism']],
  ['Mohammed Rafiq Khan', 61, 'M', '+919892233471', 'Cardiology', 'Dr. Sunita Rao', 'waiting', '2026-12-10T09:05:00+05:30', [], ['Type 2 Diabetes', 'Hypertension', 'Post-MI']],
  ['Kavita Deshpande', 28, 'F', '+919765012280', 'Obstetrics & Gynaecology', 'Dr. Meera Kulkarni', 'waiting', '2026-12-10T09:12:00+05:30', [], ['Pregnancy — 32 wks']],
  ['Arjun Nair', 9, 'M', '+919447718302', 'Paediatrics', 'Dr. Vikram Shah', 'in-consultation', '2026-12-10T09:30:00+05:30', ['Peanuts', 'Sulfa drugs'], ['Asthma']],
  ['Lakshmi Venkataraman', 72, 'F', '+919840066913', 'Orthopaedics', 'Dr. Anil Joshi', 'admitted', '2026-12-08T14:10:00+05:30', ['Latex'], ['Osteoporosis', 'Hip fracture']],
  ['Rahul Sharma', 45, 'M', '+919810992244', 'Gastroenterology', 'Dr. Priya Nambiar', 'scheduled', '2026-12-10T11:30:00+05:30', [], []],
  ['Fatima Sheikh', 52, 'F', '+919324871105', 'Endocrinology', 'Dr. Rohan Mehta', 'discharged', '2026-12-09T16:45:00+05:30', [], ['Type 2 Diabetes']],
  ['Gurpreet Singh', 67, 'M', '+919876543120', 'Nephrology', 'Dr. Sandeep Bhat', 'admitted', '2026-12-07T10:00:00+05:30', ['Iodinated contrast'], ['CKD Stage 4', 'Dialysis-dependent']],
  ['Sneha Patil', 23, 'F', '+919112304478', 'Dermatology', 'Dr. Neha Kapoor', 'waiting', '2026-12-10T09:18:00+05:30', [], []],
  ['Imran Qureshi', 39, 'M', '+919930112256', 'Pulmonology', 'Dr. Sunita Rao', 'scheduled', '2026-12-10T12:15:00+05:30', ['Aspirin'], ['COPD']],
  ['Deepa Menon', 58, 'F', '+919745608821', 'Oncology', 'Dr. Arvind Pillai', 'in-consultation', '2026-12-10T09:00:00+05:30', [], ['Breast carcinoma — on chemo']],
  ['Suresh Babu', 81, 'M', '+919444127790', 'Geriatrics', 'Dr. Meera Kulkarni', 'admitted', '2026-12-09T08:30:00+05:30', ['Morphine'], ['Dementia', 'Atrial fibrillation', 'On warfarin']],
  ['Pooja Agarwal', 31, 'F', '+919830775124', 'ENT', 'Dr. Vikram Shah', 'discharged', '2026-12-08T12:20:00+05:30', [], []],
  ['Harish Chandra Reddy', 49, 'M', '+919849302265', 'Cardiology', 'Dr. Sunita Rao', 'waiting', '2026-12-10T08:55:00+05:30', [], ['Unstable angina']],
  ['Tanvi Bhosale', 6, 'F', '+919822146673', 'Paediatrics', 'Dr. Vikram Shah', 'scheduled', '2026-12-10T10:45:00+05:30', ['Egg'], []],
  ['Vijay Kulkarni', 56, 'M', '+919011874402', 'General Surgery', 'Dr. Anil Joshi', 'discharged', '2026-12-06T11:05:00+05:30', [], ['Post-cholecystectomy']],
];

export const MOCK_PATIENTS: Patient[] = ROWS.map(
  ([name, age, sex, phone, department, doctor, status, lastVisit, allergies, conditions], i) => ({
    id: `pat_${String(i + 1).padStart(4, '0')}`,
    uhid: `SMH-${String(4800 + i * 7).padStart(6, '0')}`,
    name,
    age,
    sex,
    phone,
    department,
    doctor,
    status,
    lastVisit,
    allergies,
    conditions,
  }),
);
