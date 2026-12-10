/**
 * Frontend view-models. These mirror what the re-founded API will expose;
 * until then every screen reads them through `lib/api/*` backed by `lib/mock/*`.
 */

export type PatientStatus = 'scheduled' | 'waiting' | 'in-consultation' | 'admitted' | 'discharged';

export type Sex = 'M' | 'F' | 'O';

export interface Patient {
  id: string;
  /** Unique Health ID, hospital-prefixed (e.g. SMH-000482). */
  uhid: string;
  name: string;
  age: number;
  sex: Sex;
  /** Full E.164 number — mask before displaying in lists. */
  phone: string;
  department: string;
  doctor: string;
  status: PatientStatus;
  /** ISO-8601 with offset; rendered in Asia/Kolkata. */
  lastVisit: string;
  allergies: string[];
  conditions: string[];
}

export interface QueueEntry {
  token: string;
  patientName: string;
  uhid: string;
  doctor: string;
  department: string;
  waitingMinutes: number;
  priority: 'routine' | 'priority' | 'urgent';
}

export interface ClinicalAlert {
  id: string;
  level: 'critical' | 'warning' | 'info';
  title: string;
  detail: string;
  /** ISO-8601 with offset. */
  at: string;
}

export interface DashboardSummary {
  stats: {
    key: string;
    label: string;
    value: string;
    delta: string;
    trend: 'up' | 'down' | 'flat';
    /** Whether "up" is good news for this metric. */
    upIsGood: boolean;
  }[];
  queue: QueueEntry[];
  alerts: ClinicalAlert[];
}

export interface Facility {
  id: string;
  name: string;
  city: string;
}
