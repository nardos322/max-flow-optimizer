import { useId, type Dispatch } from 'react';

import type { AppAction } from '../../../state/appState.js';
import type { InstanceDraft } from '../../../types.js';
import { Badge, EmptyState } from '../../../shared/ui/index.js';
import { DeleteActions } from '../../../shared/ui/DeleteActions.js';
import { AvailabilityByPeriod } from './AvailabilityByPeriod.js';

export function MedicAvailabilityCard({
  dispatch,
  instanceDraft,
  medic,
  selectedDays,
  reviewPeriodId,
  reviewDayId,
  expanded,
  onToggle,
  onEditMedic
}: {
  dispatch: Dispatch<AppAction>;
  instanceDraft: InstanceDraft;
  medic: InstanceDraft['medics'][number];
  selectedDays: Set<string>;
  reviewPeriodId: string | null;
  reviewDayId: string | null;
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
                {medic.name}
              </span>
            </span>
            <span className="ml-auto"><Badge tone="draft">{selectedDays.size} {availabilityLabel}</Badge></span>
          </button>
        </h3>
        <DeleteActions label={medic.name} action="Eliminar médico"
          actions={[{ label: 'Editar médico', onClick: () => onEditMedic(medic.id) }]}
          description={() => `Se eliminará a ${medic.name} del plantel. Fechas con disponibilidad registrada que se eliminarán: ${selectedDays.size}.`}
          onDelete={() => {
            if (expanded) onToggle();
            dispatch({ type: 'deleteMedic', medicId: medic.id });
          }} />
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
                reviewDayId={reviewDayId}
              />
            )}
          </div>
        ) : null}
      </div>
    </li>
  );
}
