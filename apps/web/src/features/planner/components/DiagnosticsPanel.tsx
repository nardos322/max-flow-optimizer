import type { SolveResponseV1 } from '@maxflow/contracts/v1';

import type { InstanceDraft } from '../../../types.js';
import { getCoverageLimits } from '../../draft/coverageLimits.js';
import { PrimaryButton } from '../../../shared/ui/index.js';
import { formatGuardDate } from '../../../lib/guardDates.js';

export function DiagnosticsPanel({
  result,
  draft,
  onReviewMaximum,
  onAddMedic,
  onReviewRoster,
  onReviewPeriod
}: {
  result: Extract<SolveResponseV1, { feasible: false }>;
  draft: InstanceDraft;
  onReviewMaximum: () => void;
  onAddMedic: () => void;
  onReviewRoster: () => void;
  onReviewPeriod: (periodId: string, dayId?: string) => void;
}) {
  const { diagnostics } = result;
  const { calendarLimit, periodLimits } = getCoverageLimits(draft);
  const dates = new Map(draft.days.map(({ id, date }) => [id, date]));
  const periods = new Map(draft.periods.flatMap(({ id, dayIds }) => dayIds.map((dayId) => [dayId, id] as const)));
  const available = new Set(draft.availability.map(({ dayId }) => dayId));
  const unavailable = new Set(diagnostics.daysWithoutAvailability);
  const affectedDays = diagnostics.uncoveredDays
    .map((id) => ({ id, date: dates.get(id), periodId: periods.get(id), noAvailability: unavailable.has(id) || !available.has(id) }))
    .sort((left, right) => (left.date ?? left.id).localeCompare(right.date ?? right.id));

  const allHaveAvailability = affectedDays.length > 0 && affectedDays.every((day) => !day.noAvailability);
  const atCapacity = result.maxFlow === draft.medics.length * draft.maxDaysPerMedic;
  const pendingDates = affectedDays.length === 1 ? 'la fecha pendiente' : `las ${affectedDays.length} fechas pendientes`;
  const capacityMessage = atCapacity && allHaveAvailability
    ? `Hay médicos disponibles para ${pendingDates}, pero el plantel ya alcanzó su máximo de ${result.maxFlow} guardias. Para cubrir las ${result.requiredFlow}, revisa el máximo por médico o amplía el plantel.`
    : calendarLimit;

  // A missing date needs day-level editing. A shortage shared by dates belongs to the period.
  const affectedPeriods = new Set(affectedDays.flatMap(({ periodId, noAvailability }) =>
    periodId && !noAvailability && periodLimits.has(periodId) ? [periodId] : []
  ));
  const reviewAcrossDates = !atCapacity && affectedDays.some(({ periodId, noAvailability }) =>
    !noAvailability && (!periodId || !periodLimits.has(periodId))
  );

  return (
    <div className="mt-4 border-t border-amber-200 pt-4">
      <h4 className="font-semibold text-amber-900">Guardias sin cubrir</h4>
      {calendarLimit && (
        <div className="mt-2 space-y-3">
          <p className="text-sm text-amber-900">{capacityMessage}</p>
          <div className="flex flex-wrap gap-2">
            <PrimaryButton type="button" onClick={onReviewMaximum}>Revisar máximo de guardias</PrimaryButton>
            <PrimaryButton type="button" tone="neutral" onClick={onAddMedic}>Agregar médico</PrimaryButton>
          </div>
        </div>
      )}
      {[...affectedPeriods].map((periodId) => (
        <div key={periodId} className="mt-3 space-y-2 text-sm">
          <p className="font-medium text-amber-900">Faltan médicos distintos en el período {periodId}</p>
          <p className="text-slate-700">{periodLimits.get(periodId)}</p>
          <PrimaryButton type="button" tone="neutral" onClick={() => onReviewPeriod(periodId)}>
            Revisar médicos del período
          </PrimaryButton>
        </div>
      ))}
      {reviewAcrossDates && (
        <div className="mt-3 space-y-2 text-sm">
          <p className="font-medium text-amber-900">Revisar el reparto entre fechas</p>
          <p className="text-slate-700">
            Hay fechas pendientes con médicos disponibles. Comprueba si otra persona puede cubrir alguna de las fechas
            que compiten por los mismos médicos. Cada médico puede cubrir una guardia por período y hasta {draft.maxDaysPerMedic} en todo el calendario.
          </p>
          <PrimaryButton type="button" tone="neutral" onClick={onReviewRoster}>Revisar disponibilidad del plantel</PrimaryButton>
        </div>
      )}
      {affectedDays.length === 0 ? (
        (!calendarLimit && <p className="mt-2 text-sm text-amber-900">Revisa la disponibilidad y los límites del borrador.</p>)
      ) : (
        <ul className="mt-2 divide-y divide-amber-200">
          {affectedDays.map(({ id, date, periodId, noAvailability }) => {
            const dateLabel = date ? 'el ' + formatGuardDate(date) : id;
            return (
              <li key={id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0 break-words text-sm">
                  <p className="font-medium text-amber-900">
                    Falta cubrir {dateLabel}{periodId ? ' · ' + periodId : ''}
                  </p>
                  {noAvailability && <p className="text-slate-700">Sin médicos disponibles</p>}
                </div>
                {periodId && noAvailability ? (
                  <PrimaryButton tone="neutral" type="button" onClick={() => onReviewPeriod(periodId, id)}>
                    Revisar disponibilidad de esta fecha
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
