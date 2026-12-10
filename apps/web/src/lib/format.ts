/**
 * Deterministic formatting helpers.
 *
 * Dates are always rendered in Asia/Kolkata and assembled from
 * `formatToParts`, so server-rendered and client-rendered output are
 * byte-identical (no hydration mismatch) regardless of the viewer's timezone
 * or ICU build.
 */

const IST = 'Asia/Kolkata';

const dateTimeParts = new Intl.DateTimeFormat('en-IN', {
  timeZone: IST,
  day: 'numeric',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
});

const dateParts = new Intl.DateTimeFormat('en-IN', {
  timeZone: IST,
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

function pick(parts: Intl.DateTimeFormatPart[], type: Intl.DateTimeFormatPartTypes): string {
  return parts.find((p) => p.type === type)?.value ?? '';
}

/** "10 Dec, 9:15 AM" */
export function formatDateTime(iso: string): string {
  const parts = dateTimeParts.formatToParts(new Date(iso));
  const period = pick(parts, 'dayPeriod').toUpperCase();
  return `${pick(parts, 'day')} ${pick(parts, 'month')}, ${pick(parts, 'hour')}:${pick(parts, 'minute')} ${period}`;
}

/** "Thursday, 10 December 2026" */
export function formatLongDate(iso: string): string {
  const parts = dateParts.formatToParts(new Date(iso));
  return `${pick(parts, 'weekday')}, ${pick(parts, 'day')} ${pick(parts, 'month')} ${pick(parts, 'year')}`;
}

/**
 * Mask all but the last two digits of a phone number. Lists show masked
 * numbers by default (PHI minimisation); the full number belongs on the
 * patient detail screen behind an explicit reveal that gets audit-logged.
 */
export function maskPhone(e164: string): string {
  const digits = e164.replace(/\D/g, '');
  if (digits.length < 4) return '••••';
  return `+${digits.slice(0, 2)} •••••• ••${digits.slice(-2)}`;
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
}
