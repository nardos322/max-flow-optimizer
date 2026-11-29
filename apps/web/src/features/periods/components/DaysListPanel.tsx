import type { Dispatch } from 'react';

import type { AppAction } from '../../../state/appState.js';
import type { InstanceDraft } from '../../../types.js';
import { Panel, PrimaryButton } from '../../../shared/ui/index.js';
import { formatGuardDate } from '../../../lib/guardDates.js';

import { DeleteActions } from './DeleteActions.js';

type DayListProps = {
  days: InstanceDraft['days'];
  availability: InstanceDraft['availability'];
  dispatch: Dispatch<AppAction>;
  onEditDay: (dayId: string) => void;
};

export function DaysListPanel(props: DayListProps) {
  return (
    <Panel title="Fechas sin periodo" subtitle="Edita una fecha para asignarla a un bloque.">
      <DayRows {...props} />
    </Panel>
  );
}

export function DayRows({ days, availability, dispatch, onEditDay }: DayListProps) {
  return (
    <ul className="divide-y divide-slate-200">
      {days.map(({ id, date }) => {
        const label = formatGuardDate(date);
        return (
          <li key={id} id={`calendar-day-${id}`} tabIndex={-1} className="flex flex-wrap items-center justify-between gap-2 py-2">
            <div className="min-w-0 break-words text-sm">
              <time dateTime={date} className="font-medium text-slate-900">{label}</time>
              {id !== date ? <span className="ml-2 text-xs text-slate-600">ID: {id}</span> : null}
            </div>
            <div className="flex flex-wrap gap-2">
              <PrimaryButton type="button" tone="neutral" aria-label={'Editar fecha ' + label} onClick={() => onEditDay(id)}>
                Editar
              </PrimaryButton>
              <DeleteActions label={`la fecha ${label} (${id})`} action="Eliminar fecha"
                description={() => {
                  const count = new Set(availability.filter((pair) => pair.dayId === id).map((pair) => pair.medicId)).size;
                  const impact = count === 0 ? 'No hay disponibilidad médica registrada para ese día.'
                    : `También se eliminará la disponibilidad de ${count} ${count === 1 ? 'médico' : 'médicos'}.`;
                  return `Se eliminará la fecha ${date} (ID: ${id}). ${impact}`;
                }}
                onDelete={() => dispatch({ type: 'deleteDay', dayId: id })} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
