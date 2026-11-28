import { useId, type Dispatch } from 'react';

import type { AppAction } from '../../../state/appState.js';
import type { InstanceDraft } from '../../../types.js';
import { EmptyState, PrimaryButton } from '../../../shared/ui/index.js';
import { AvailabilityByPeriod } from './AvailabilityByPeriod.js';

export function MedicAvailabilityCard({
  dispatch,
  instanceDraft,
  medic,
  selectedDays,
  reviewPeriodId,
  expanded,
  onToggle,
  onEditMedic
}: {
  dispatch: Dispatch<AppAction>;
  instanceDraft: InstanceDraft;
  medic: InstanceDraft['medics'][number];
  selectedDays: Set<string>;
  reviewPeriodId: string | null;
  expanded: boolean;
  onToggle: () => void;
  onEditMedic: (medicId: string) => void;
}) {
  const detailId = useId();
  const availabilityLabel = selectedDays.size === 1 ? 'fecha disponible' : 'fechas disponibles';

  return (
    <li className="rounded-lg border border-slate-200 bg-white p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="min-w-0 flex-1">
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={detailId}
            onClick={onToggle}
            className="flex w-full min-w-0 items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-slate-50 focus-visible:outline-cyan-700"
          >
            <span aria-hidden="true" className="text-slate-500">{expanded ? '▾' : '▸'}</span>
            <span className="min-w-0 break-words">
              <span className="block text-sm font-semibold text-slate-900">
                {medic.name} <span className="text-xs font-normal text-slate-500">({medic.id})</span>
              </span>
              <span className="block text-xs font-normal text-slate-600">{selectedDays.size} {availabilityLabel}</span>
            </span>
          </button>
        </h3>
        <div className="flex flex-wrap gap-2">
          <PrimaryButton tone="neutral" type="button" aria-label={'Editar a ' + medic.name} onClick={() => onEditMedic(medic.id)}>
            Editar
          </PrimaryButton>
          <PrimaryButton
            tone="danger"
            type="button"
            aria-label={'Eliminar a ' + medic.name}
            onClick={() => {
              if (expanded) onToggle();
              dispatch({ type: 'deleteMedic', medicId: medic.id });
            }}
          >
            Eliminar
          </PrimaryButton>
        </div>
      </div>
      <div id={detailId} hidden={!expanded}>
        {expanded ? (
          <div className="mt-3 border-t border-slate-200 pt-3">
            {instanceDraft.days.length === 0 || instanceDraft.periods.length === 0 ? (
              <EmptyState
                title="Disponibilidad sin fechas"
                message="Carga periodos y fechas antes de marcar la disponibilidad."
              />
            ) : (
              <AvailabilityByPeriod
                dispatch={dispatch}
                instanceDraft={instanceDraft}
                medicId={medic.id}
                selectedDays={selectedDays}
                reviewPeriodId={reviewPeriodId}
              />
            )}
          </div>
        ) : null}
      </div>
    </li>
  );
}
