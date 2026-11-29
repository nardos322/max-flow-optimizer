import type { Dispatch } from 'react';

import type { AppAction } from '../../../state/appState.js';
import type { InstanceDraft } from '../../../types.js';
import { Badge, EmptyState, Panel } from '../../../shared/ui/index.js';
import { compareGuardDates, summarizeGuardDates } from '../../../lib/guardDates.js';
import { DeleteActions } from '../../../shared/ui/DeleteActions.js';
import { DayRows } from './DaysListPanel.js';

export function PeriodsListPanel({
  dispatch,
  instanceDraft,
  onAddDay,
  onEditPeriod,
  onEditDay
}: {
  dispatch: Dispatch<AppAction>;
  instanceDraft: InstanceDraft;
  onAddDay: (periodId: string) => void;
  onEditPeriod: (periodId: string) => void;
  onEditDay: (dayId: string) => void;
}) {
  const daysById = new Map(instanceDraft.days.map((day) => [day.id, day]));
  const blocks = instanceDraft.periods
    .map((period) => {
      const dates = [...new Set(period.dayIds)].flatMap((dayId) => {
        const day = daysById.get(dayId);
        return day ? [day] : [];
      }).sort(compareGuardDates);
      return { period, dates };
    })
    .sort((left, right) => {
      const leftStart = left.dates[0]?.date;
      const rightStart = right.dates[0]?.date;
      if (!leftStart && rightStart) return 1;
      if (leftStart && !rightStart) return -1;
      return (leftStart ?? '').localeCompare(rightStart ?? '') || left.period.id.localeCompare(right.period.id);
    });

  return (
    <Panel title="Bloques de guardias" subtitle={`${blocks.length} periodos · ${instanceDraft.days.length} fechas`}>
      {blocks.length === 0 ? (
        <EmptyState title="Sin periodos" message="Crea un periodo para agrupar las fechas a cubrir." />
      ) : (
        <ul aria-label="Calendario de periodos" className="space-y-2">
          {blocks.map(({ period, dates }) => {
            const name = period.id.replace(/[-_]+/g, ' ').trim() || period.id;
            const label = name.charAt(0).toLocaleUpperCase('es-AR') + name.slice(1);
            const missingIds = period.dayIds.filter((dayId) => !daysById.has(dayId));

            let status = dates.length ? `${dates.length} ${dates.length === 1 ? 'guardia' : 'guardias'}` : 'Sin fechas';
            if (missingIds.length) {
              status = missingIds.length === 1 ? 'Fecha no encontrada' : 'Fechas no encontradas';
            }

            return (
              <li key={period.id} className="relative [anchor-scope:--period-count]">
                <details id={`calendar-period-${period.id}`} className="group rounded-lg border border-slate-200">
                  <summary className="grid cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-lg py-3 pl-3 pr-14 hover:bg-slate-50 focus-visible:outline-cyan-700">
                    <span className="flex min-w-0 flex-1 items-center gap-2">
                      <span aria-hidden="true" className="text-slate-500 transition-transform group-open:rotate-90">▸</span>
                      <span className="min-w-0 break-words">
                        <span className="block font-semibold text-slate-900">{label}</span>
                        {dates.length > 0 && <span className="block text-sm text-slate-600">{summarizeGuardDates(dates)}</span>}
                      </span>
                    </span>
                    <span className="inline-flex [anchor-name:--period-count]">
                      <Badge tone={missingIds.length ? 'infeasible' : 'draft'}>{status}</Badge>
                    </span>
                  </summary>
                  {(dates.length > 0 || missingIds.length > 0) && <div className="border-t border-slate-200 px-3 py-3">
                    {missingIds.length > 0 ? (
                      <p className="break-words text-sm text-amber-800">Fechas no encontradas: {missingIds.join(', ')}</p>
                    ) : null}
                    <DayRows availability={instanceDraft.availability} days={dates} dispatch={dispatch} onEditDay={onEditDay} />
                  </div>}
                </details>
                <div className="absolute right-1 top-1 has-[button[aria-expanded=true]]:z-20 supports-[top:anchor(center)]:[position-anchor:--period-count] supports-[top:anchor(center)]:[top:anchor(center)] supports-[top:anchor(center)]:-translate-y-1/2">
                  <DeleteActions label={`el período ${label}`} action="Eliminar período"
                    actions={[
                      { label: period.dayIds.length ? 'Agregar fecha' : 'Agregar primera fecha', onClick: () => onAddDay(period.id) },
                      { label: 'Editar período', onClick: () => onEditPeriod(period.id) }
                    ]}
                    description={() => {
                      if (!period.dayIds.length) return `Se eliminará el período vacío «${label}».`;
                      const shared = new Set(instanceDraft.periods.filter((item) => item.id !== period.id).flatMap((item) => item.dayIds));
                      const count = dates.filter((day) => !shared.has(day.id)).length;
                      const impact = count === 1 ? '1 fecha y su disponibilidad médica' : `${count} fechas y su disponibilidad médica`;
                      return count ? `Se eliminará el período «${label}». También se eliminarán ${impact}.` : `Se eliminará el período «${label}».`;
                    }}
                    onDelete={() => dispatch({ type: 'deletePeriod', periodId: period.id })} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
