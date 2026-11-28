import type { Dispatch } from 'react';

import type { AppAction } from '../../../state/appState.js';
import type { InstanceDraft } from '../../../types.js';
import { Panel, PrimaryButton } from '../../../shared/ui/index.js';
import { formatGuardDate } from '../periodCalendar.js';

type DayListProps = {
  days: InstanceDraft['days'];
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

export function DayRows({ days, dispatch, onEditDay }: DayListProps) {
  return (
    <ul className="divide-y divide-slate-200">
      {days.map(({ id, date }) => {
        const label = formatGuardDate(date);
        return (
          <li key={id} className="flex flex-wrap items-center justify-between gap-2 py-2">
            <div className="min-w-0 break-words text-sm">
              <time dateTime={date} className="font-medium text-slate-900">{label}</time>
              {id !== date ? <span className="ml-2 text-xs text-slate-600">ID: {id}</span> : null}
            </div>
            <div className="flex flex-wrap gap-2">
              <PrimaryButton type="button" tone="neutral" aria-label={'Editar fecha ' + label} onClick={() => onEditDay(id)}>
                Editar
              </PrimaryButton>
              <PrimaryButton
                type="button"
                tone="danger"
                aria-label={'Eliminar fecha ' + label}
                onClick={() => dispatch({ type: 'deleteDay', dayId: id })}
              >
                Eliminar
              </PrimaryButton>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
