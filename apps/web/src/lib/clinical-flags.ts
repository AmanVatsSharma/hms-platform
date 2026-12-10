import type { Patient } from '@/lib/api/types';

export type AlertLevel = 'none' | 'caution' | 'critical';

/**
 * Conditions that make a patient "high risk" on sight. Matched as
 * case-insensitive substrings against `patient.conditions`.
 */
const HIGH_RISK_CONDITIONS = ['unstable angina', 'post-mi', 'dialysis', 'on warfarin', 'on chemo'];

/**
 * Decides which marker a patient row shows in lists.
 *
 *   'critical' → red dot; staff should read the chart before touching the patient
 *   'caution'  → amber dot; something worth a glance (e.g. a documented allergy)
 *   'none'     → no marker
 *
 * TODO(you): this is clinical policy, not plumbing — tune it for how your
 * hospitals actually triage. Trade-offs to weigh:
 *   - Alert fatigue: if too many rows are red, nobody notices the red ones.
 *     Is *any* allergy "caution", or only drug/latex allergies?
 *   - Should age matter (neonates, >80) or pregnancy status?
 *   - Should this come from a per-facility setting instead of a constant?
 *     (The product decision is settings + masters, no rules engine — so a
 *     configurable list of high-risk condition tags fits; arbitrary rules don't.)
 */
export function getAlertLevel(patient: Patient): AlertLevel {
  const conditions = patient.conditions.map((c) => c.toLowerCase());
  const isHighRisk = HIGH_RISK_CONDITIONS.some((risk) => conditions.some((c) => c.includes(risk)));
  if (isHighRisk) return 'critical';
  if (patient.allergies.length > 0) return 'caution';
  return 'none';
}
