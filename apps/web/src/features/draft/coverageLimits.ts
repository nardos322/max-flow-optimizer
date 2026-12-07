import type { InstanceDraft } from '../../types.js';

export function getCoverageLimits(draft: InstanceDraft) {
  const capacity = draft.medics.length * draft.maxDaysPerMedic;
  const calendarLimit = capacity < draft.days.length
    ? `El calendario necesita ${draft.days.length} guardias. Con el máximo actual de ${draft.maxDaysPerMedic} por médico, el plantel puede cubrir como máximo ${capacity}. Revisa «Máximo de guardias por médico» en «Datos del borrador» o incorpora otro médico disponible.`
    : null;

  const periodByDay = new Map(draft.periods.flatMap((period) => period.dayIds.map((id) => [id, period.id] as const)));
  const availableByPeriod = new Map(draft.periods.map(({ id }) => [id, new Set<string>()]));
  for (const pair of draft.availability) {
    const periodId = periodByDay.get(pair.dayId);
    if (periodId) availableByPeriod.get(periodId)?.add(pair.medicId);
  }

  const periodLimits = new Map<string, string>();
  const periodAvailableCounts = new Map<string, number>();
  for (const period of draft.periods) {
    const available = availableByPeriod.get(period.id)?.size ?? 0;
    periodAvailableCounts.set(period.id, available);
    if (available < period.dayIds.length) {
      const missing = period.dayIds.length - available;
      periodLimits.set(period.id,
        `Cada médico puede cubrir una sola guardia en este período. Para sus ${period.dayIds.length} fechas hay ${available} ${available === 1 ? 'médico disponible' : 'médicos disponibles'}. Hace falta disponibilidad de al menos ${missing} ${missing === 1 ? 'médico más' : 'médicos más'} en el período.`);
    }
  }
  return { calendarLimit, periodLimits, periodAvailableCounts };
}
