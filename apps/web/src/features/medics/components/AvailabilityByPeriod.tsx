import type { Dispatch } from 'react';

import type { AppAction } from '../../../state/appState.js';
import type { InstanceDraft } from '../../../types.js';

export function AvailabilityByPeriod({
  dispatch,
  instanceDraft,
  medicId,
  selectedDays,
  reviewPeriodId
}: {
  dispatch: Dispatch<AppAction>;
  instanceDraft: InstanceDraft;
  medicId: string;
  selectedDays: Set<string>;
  reviewPeriodId: string | null;
}) {
  const days = new Map(instanceDraft.days.map(({ id, date }) => [id, date]));
  const periods = reviewPeriodId
    ? instanceDraft.periods.filter((period) => period.id === reviewPeriodId)
    : instanceDraft.periods;

  return (
    <div className="grid gap-3 lg:grid-cols-2">
      {periods.map((period) => (
        <section key={period.id} aria-label={period.id} className="min-w-0 rounded-lg border border-slate-200 p-3">
          <h4 className="break-words text-sm font-semibold text-slate-900">{period.id}</h4>
          {period.dayIds.length === 0 ? (
            <p className="mt-2 text-sm text-slate-600">Periodo sin fechas asignadas.</p>
          ) : (
            <div className="mt-2 space-y-1">
              {[...period.dayIds].sort((left, right) => (days.get(left) ?? left).localeCompare(days.get(right) ?? right)).map((dayId) => (
                <label
                  key={dayId}
                  className="flex min-h-10 cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-1 text-sm hover:bg-slate-50"
                >
                  <span className="min-w-0 break-words font-medium text-slate-900">{days.get(dayId) ?? dayId}</span>
                  <input
                    type="checkbox"
                    className="h-4 w-4 shrink-0 accent-cyan-700"
                    checked={selectedDays.has(dayId)}
                    onChange={() => dispatch({ type: 'toggleAvailability', medicId, dayId })}
                  />
                </label>
              ))}
            </div>
          )}
        </section>
      ))}
    </div>
  );
}
