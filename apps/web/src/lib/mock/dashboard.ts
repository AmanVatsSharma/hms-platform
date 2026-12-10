import type { DashboardSummary, Facility } from '@/lib/api/types';

export const MOCK_FACILITIES: Facility[] = [
  { id: 'fac_smh_pune', name: 'Sunrise Multispeciality', city: 'Pune' },
  { id: 'fac_smh_nashik', name: 'Sunrise Day-Care Centre', city: 'Nashik' },
  { id: 'fac_smh_mumbai', name: 'Sunrise Women & Child', city: 'Mumbai' },
];

export const MOCK_DASHBOARD: DashboardSummary = {
  stats: [
    { key: 'opd', label: 'OPD visits today', value: '184', delta: '+12% vs last Thu', trend: 'up', upIsGood: true },
    { key: 'beds', label: 'Bed occupancy', value: '78%', delta: '94 of 120 beds', trend: 'up', upIsGood: false },
    { key: 'labs', label: 'Lab reports pending', value: '23', delta: '4 overdue > 2h', trend: 'down', upIsGood: false },
    { key: 'revenue', label: 'Collections today', value: '₹4,86,200', delta: '+6% vs last Thu', trend: 'up', upIsGood: true },
  ],
  queue: [
    { token: 'A-014', patientName: 'Harish Chandra Reddy', uhid: 'SMH-004893', doctor: 'Dr. Sunita Rao', department: 'Cardiology', waitingMinutes: 47, priority: 'urgent' },
    { token: 'A-015', patientName: 'Mohammed Rafiq Khan', uhid: 'SMH-004807', doctor: 'Dr. Sunita Rao', department: 'Cardiology', waitingMinutes: 37, priority: 'priority' },
    { token: 'B-022', patientName: 'Kavita Deshpande', uhid: 'SMH-004814', doctor: 'Dr. Meera Kulkarni', department: 'Obstetrics & Gynaecology', waitingMinutes: 30, priority: 'priority' },
    { token: 'C-031', patientName: 'Sneha Patil', uhid: 'SMH-004856', doctor: 'Dr. Neha Kapoor', department: 'Dermatology', waitingMinutes: 24, priority: 'routine' },
    { token: 'C-032', patientName: 'Rahul Sharma', uhid: 'SMH-004835', doctor: 'Dr. Priya Nambiar', department: 'Gastroenterology', waitingMinutes: 12, priority: 'routine' },
  ],
  alerts: [
    { id: 'al_1', level: 'critical', title: 'Critical potassium — Bed 14B', detail: 'Gurpreet Singh · K⁺ 6.4 mmol/L, repeat sample requested', at: '2026-12-10T09:31:00+05:30' },
    { id: 'al_2', level: 'warning', title: 'Warfarin + new antibiotic order', detail: 'Suresh Babu · interaction check overridden by Dr. Kulkarni', at: '2026-12-10T09:08:00+05:30' },
    { id: 'al_3', level: 'warning', title: 'Pharmacy stock below reorder level', detail: 'Inj. Ceftriaxone 1g — 38 vials left (reorder at 60)', at: '2026-12-10T08:40:00+05:30' },
    { id: 'al_4', level: 'info', title: 'NABH audit sampling due Friday', detail: 'Medication safety checklist — ward 3, ward 4', at: '2026-12-10T08:00:00+05:30' },
  ],
};
