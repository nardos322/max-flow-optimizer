import type { SolveResponseV1 } from '@maxflow/contracts/v1';

import type { InstanceDraft } from '../../../types.js';
import { PrimaryButton } from '../../../shared/ui/index.js';

const dateFormatter = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'long', timeZone: 'UTC' });

export function DiagnosticsPanel({
  diagnostics,
  draft,
  onReviewPeriod
}: {
  diagnostics: Extract<SolveResponseV1, { feasible: false }>['diagnostics'];
  draft: InstanceDraft;
  onReviewPeriod: (periodId: string) => void;
}) {
  const dates = new Map(draft.days.map(({ id, date }) => [id, date]));
  const periods = new Map(draft.periods.flatMap(({ id, dayIds }) => dayIds.map((dayId) => [dayId, id] as const)));
  const available = new Set(draft.availability.map(({ dayId }) => dayId));
  const unavailable = new Set(diagnostics.daysWithoutAvailability);
  const affectedDays = diagnostics.uncoveredDays
    .map((id) => ({ id, date: dates.get(id), periodId: periods.get(id) }))
    .sort((left, right) => (left.date ?? left.id).localeCompare(right.date ?? right.id));

  return (
    <div className="mt-4 border-t border-amber-200 pt-4">
      <h4 className="font-semibold text-amber-900">Guardias sin cubrir</h4>
      {affectedDays.length === 0 ? (
        <p className="mt-2 text-sm text-amber-900">Revisa la disponibilidad y los límites del borrador.</p>
      ) : (
        <ul className="mt-2 divide-y divide-amber-200">
          {affectedDays.map(({ id, date, periodId }) => {
            const dateLabel = date ? 'el ' + dateFormatter.format(new Date(date + 'T00:00:00Z')) : id;
            return (
              <li key={id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0 break-words text-sm">
                  <p className="font-medium text-amber-900">
                    Falta cubrir {dateLabel}{periodId ? ' · ' + periodId : ''}
                  </p>
                  <p className="text-slate-700">
                    {unavailable.has(id) || !available.has(id)
                      ? 'Sin médicos disponibles'
                      : 'Quedó sin cubrir con las restricciones actuales'}
                  </p>
                </div>
                {periodId ? (
                  <PrimaryButton tone="neutral" type="button" onClick={() => onReviewPeriod(periodId)}>
                    Revisar disponibilidad
                  </PrimaryButton>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
