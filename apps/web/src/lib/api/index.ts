/**
 * Data access seam. Every screen reads through these functions.
 * Today they return mock data; when the re-founded API lands, replace the
 * bodies with real fetches (tenant-scoped, auth'd) — pages do not change.
 */
import { MOCK_DASHBOARD, MOCK_FACILITIES } from '@/lib/mock/dashboard';
import { MOCK_PATIENTS } from '@/lib/mock/patients';
import type { DashboardSummary, Facility, Patient } from './types';

export async function listPatients(): Promise<Patient[]> {
  return MOCK_PATIENTS;
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
  return MOCK_DASHBOARD;
}

export async function listFacilities(): Promise<Facility[]> {
  return MOCK_FACILITIES;
}

export type * from './types';
