/**
 * Date utility functions
 */

import dayjs from 'dayjs';

export { default as dayjs } from 'dayjs';

export * from 'dayjs/plugin/customParseFormat';
export * from 'dayjs/plugin/relativeTime';
export * from 'dayjs/plugin/isBetween';
export * from 'dayjs/plugin/isSameOrAfter';
export * from 'dayjs/plugin/isSameOrBefore';
export * from 'dayjs/plugin/advancedFormat';
export * from 'dayjs/plugin/weekOfYear';
export * from 'dayjs/plugin/quarterOfYear';
export * from 'dayjs/plugin/utc';

import utc from 'dayjs/plugin/utc';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import relativeTime from 'dayjs/plugin/relativeTime';
import isBetween from 'dayjs/plugin/isBetween';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import advancedFormat from 'dayjs/plugin/advancedFormat';
import weekOfYear from 'dayjs/plugin/weekOfYear';
import quarterOfYear from 'dayjs/plugin/quarterOfYear';

dayjs.extend(utc);
dayjs.extend(customParseFormat);
dayjs.extend(relativeTime);
dayjs.extend(isBetween);
dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);
dayjs.extend(advancedFormat);
dayjs.extend(weekOfYear);
dayjs.extend(quarterOfYear);

/**
 * Get current date/time as ISO string
 */
export function now(): string {
  return dayjs().toISOString();
}

/**
 * Format a date for display
 */
export function formatDate(date: string | Date, format = 'DD/MM/YYYY'): string {
  return dayjs(date).format(format);
}

/**
 * Format a date for display with time
 */
export function formatDateTime(date: string | Date, format = 'DD/MM/YYYY hh:mm A'): string {
  return dayjs(date).format(format);
}

/**
 * Add days to a date
 */
export function addDays(date: string | Date, days: number): string {
  return dayjs(date).add(days, 'day').toISOString();
}

/**
 * Add months to a date
 */
export function addMonths(date: string | Date, months: number): string {
  return dayjs(date).add(months, 'month').toISOString();
}

/**
 * Subtract days from a date
 */
export function subtractDays(date: string | Date, days: number): string {
  return dayjs(date).subtract(days, 'day').toISOString();
}

/**
 * Get start of day
 */
export function startOfDay(date: string | Date): string {
  return dayjs(date).startOf('day').toISOString();
}

/**
 * Get end of day
 */
export function endOfDay(date: string | Date): string {
  return dayjs(date).endOf('day').toISOString();
}

/**
 * Check if a date is today
 */
export function isToday(date: string | Date): boolean {
  return dayjs(date).isSame(dayjs(), 'day');
}

/**
 * Get difference in days between two dates
 */
export function diffInDays(date1: string | Date, date2: string | Date): number {
  return dayjs(date1).diff(dayjs(date2), 'day');
}

/**
 * Check if date1 is after date2
 */
export function isAfter(date1: string | Date, date2: string | Date): boolean {
  return dayjs(date1).isAfter(dayjs(date2));
}

/**
 * Check if date1 is before date2
 */
export function isBefore(date1: string | Date, date2: string | Date): boolean {
  return dayjs(date1).isBefore(dayjs(date2));
}

/**
 * Get age from a birth date
 */
export function getAge(birthDate: string | Date): number {
  return dayjs().diff(dayjs(birthDate), 'year');
}

/**
 * Get start and end of a month
 */
export function getMonthRange(date: string | Date): { start: string; end: string } {
  const start = dayjs(date).startOf('month').toISOString();
  const end = dayjs(date).endOf('month').toISOString();
  return { start, end };
}

/**
 * Check if two dates are on the same day
 */
export function isSameDay(date1: string | Date, date2: string | Date): boolean {
  return dayjs(date1).isSame(dayjs(date2), 'day');
}
