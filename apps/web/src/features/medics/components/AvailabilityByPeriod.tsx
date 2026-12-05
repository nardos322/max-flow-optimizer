import type { Dispatch } from 'react';

import type { AppAction } from '../../../state/appState.js';
import type { InstanceDraft } from '../../../types.js';

import { formatGuardDate } from '../../../lib/guardDates.js';
import { PrimaryButton } from '../../../shared/ui/index.js';

export function AvailabilityByPeriod({
  dispatch,
  instanceDraft,
  medicId,
  selectedDays,
  reviewPeriodId,
  reviewDayId
}: {
  dispatch: Dispatch<AppAction>;
  instanceDraft: InstanceDraft;
  medicId: string;
  selectedDays: Set<string>;
  reviewPeriodId: string | null;
  reviewDayId: string | null;
}) {
  const days = new Map(instanceDraft.days.map(({ id, date }) => [id, date]));
  const periods = reviewPeriodId
    ? instanceDraft.periods.filter((period) => period.id === reviewPeriodId)
    : instanceDraft.periods;

  return (
    <div className="grid gap-3 lg:grid-cols-2">
      {periods.map((period) => {
        const dayIds = [...new Set(period.dayIds)].filter((id) => days.has(id));
        const allSelected = dayIds.length > 0 && dayIds.every((id) => selectedDays.has(id));
        return (
        <section key={period.id} aria-label={period.id} className="min-w-0 rounded-lg border border-slate-200 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="min-w-0 break-words border-l-2 border-cyan-600 pl-2 text-base font-semibold text-cyan-800">{period.id.replace(/[-_]+/g, ' ')}</h4>
            {dayIds.length > 0 && <PrimaryButton type="button" tone="neutral" onClick={() => {
              const group = new Set(dayIds);
              const availability = instanceDraft.availability.filter((pair) => pair.medicId !== medicId || !group.has(pair.dayId));
              if (!allSelected) availability.push(...dayIds.map((dayId) => ({ medicId, dayId })));
              dispatch({ type: 'setAvailability', availability });
            }}>{allSelected ? 'Desmarcar todas' : 'Marcar todas'}</PrimaryButton>}
          </div>
          {period.dayIds.length === 0 ? (
            <p className="mt-2 text-sm text-slate-600">Periodo sin fechas asignadas.</p>
          ) : (
            <div className="mt-2 space-y-1">
              {[...period.dayIds].sort((left, right) => (days.get(left) ?? left).localeCompare(days.get(right) ?? right)).map((dayId) => (
                <label
                  key={dayId}
                  className={`flex min-h-10 cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-1 text-sm hover:bg-slate-50 ${dayId === reviewDayId ? 'bg-amber-50 ring-1 ring-amber-300' : ''}`}
                >
                  <span className="min-w-0 break-words text-slate-700">
                    {days.has(dayId) ? formatGuardDate(days.get(dayId)!, true) : 'Fecha no encontrada'}
                    {dayId === reviewDayId ? <span className="ml-2 font-medium text-amber-900">Fecha sin cubrir</span> : null}
                    {reviewDayId && dayId !== reviewDayId ? <span className="ml-2 text-slate-600">{selectedDays.has(dayId) ? 'Disponible' : 'No disponible'}</span> : null}
                  </span>
                  <input
                    type="checkbox"
                    className="h-4 w-4 shrink-0 accent-cyan-700"
                    disabled={!days.has(dayId)}
                    checked={selectedDays.has(dayId)}
                    onChange={() => dispatch({ type: 'toggleAvailability', medicId, dayId })}
                  />
                </label>
              ))}
            </div>
          )}
        </section>
      );
      })}
    </div>
  );
}
