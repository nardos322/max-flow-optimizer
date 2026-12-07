import { DaySchema } from '@maxflow/contracts/v1/schemas';
import type { InstanceDraft } from '../types.js';

type GuardDate = InstanceDraft['days'][number];

const dayFormatter = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'long', timeZone: 'UTC' });
const weekdayFormatter = new Intl.DateTimeFormat('es-AR', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC'
});
const fullDateFormatter = new Intl.DateTimeFormat('es-AR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC'
});

export function compareGuardDates(left: GuardDate, right: GuardDate): number {
  return left.date.localeCompare(right.date) || left.id.localeCompare(right.id);
}

function formatDate(date: string, formatter: Intl.DateTimeFormat): string {
  const value = new Date(date + 'T00:00:00Z');
  if (!DaySchema.shape.date.safeParse(date).success) return date || 'Fecha sin definir';
  return formatter.format(value);
}

export function formatGuardDate(date: string, includeYear = false): string {
  return formatDate(date, includeYear ? fullDateFormatter : dayFormatter);
}

export function formatGuardDateWithWeekday(date: string): string {
  return formatDate(date, weekdayFormatter);
}

export function summarizeGuardDates(dates: GuardDate[]): string {
  const invalid = dates.find(({ date }) => !DaySchema.shape.date.safeParse(date).success);
  if (invalid) return invalid.date || 'Fecha sin definir';
  const first = dates[0]?.date;
  if (!first) return 'Sin fechas asignadas';
  if (dates.length === 1) return formatGuardDate(first);

  const firstTime = Date.parse(first);
  const consecutive = dates.every(({ date }, index) => Date.parse(date) === firstTime + index * 86_400_000);
  if (!consecutive) return 'Desde el ' + formatGuardDate(first) + ' · Fechas no consecutivas';

  const last = dates[dates.length - 1].date;
  if (first.slice(0, 7) === last.slice(0, 7)) return Number(first.slice(-2)) + '–' + formatGuardDate(last);
  const formatter = first.slice(0, 4) === last.slice(0, 4) ? dayFormatter : fullDateFormatter;
  return formatter.format(Date.parse(first)) + ' – ' + formatter.format(Date.parse(last));
}
