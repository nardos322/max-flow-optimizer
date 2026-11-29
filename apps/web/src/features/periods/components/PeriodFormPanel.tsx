import { formatGuardDate } from '../../../lib/guardDates.js';
import type { UseFormReturn } from 'react-hook-form';

import type { InstanceDraft } from '../../../types.js';
import { EmptyState, Field, TextInput } from '../../../shared/ui/index.js';
import type { PeriodFormValues } from '../types.js';

export function PeriodFormPanel({
  assignableDays,
  editingPeriod,
  instanceDraft,
  periodForm,
  selectedDayIds,
  onSelectedDayIdsChange,
  onSubmit
}: {
  assignableDays: InstanceDraft['days'];
  editingPeriod: InstanceDraft['periods'][number] | null;
  instanceDraft: InstanceDraft;
  periodForm: UseFormReturn<PeriodFormValues>;
  selectedDayIds: string[];
  onSelectedDayIdsChange: (dayIds: string[]) => void;
  onSubmit: (values: PeriodFormValues) => void;
}) {
  return (
    <form id="calendar-editor" className="space-y-4" onSubmit={periodForm.handleSubmit(onSubmit)}>
      <Field label="Nombre del período" error={periodForm.formState.errors.id?.message}>
        <TextInput
          placeholder="invierno"
          {...periodForm.register('id', {
            setValueAs: (value: string) => value.trim(),
            required: 'Ingresá el nombre del período.',
            maxLength: { value: 128, message: 'El nombre admite hasta 128 caracteres.' },
            validate: (id) => id === editingPeriod?.id || !instanceDraft.periods.some((period) => period.id === id) || 'Ya existe un período con ese nombre.'
          })}
        />
      </Field>

      <div className="flex-1">
        {editingPeriod ? (
          <AssignableDays
            assignableDays={assignableDays}
            dayCount={instanceDraft.days.length}
            selectedDayIds={selectedDayIds}
            onSelectedDayIdsChange={onSelectedDayIdsChange}
          />
        ) : null}
      </div>
    </form>
  );
}

function AssignableDays({
  assignableDays,
  dayCount,
  selectedDayIds,
  onSelectedDayIdsChange
}: {
  assignableDays: InstanceDraft['days'];
  dayCount: number;
  selectedDayIds: string[];
  onSelectedDayIdsChange: (dayIds: string[]) => void;
}) {
  if (dayCount === 0) {
    return <EmptyState title="Sin dias cargados" message="Crea el primer dia para poder asociarlo a un periodo." />;
  }

  if (assignableDays.length === 0) {
    return <EmptyState title="Sin dias disponibles" message="Todos los dias existentes ya estan asociados a otros periodos." />;
  }

  return (
    <div className="space-y-2">
      <span className="text-sm font-medium text-slate-700">Dias asignados o disponibles para este periodo</span>
      <div className="grid gap-2 sm:grid-cols-2">
        {assignableDays.map((day) => (
          <label
            key={day.id}
            className="flex min-h-12 items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm"
          >
            <time dateTime={day.date} className="font-medium text-slate-900">{formatGuardDate(day.date, true)}</time>
            <input
              type="checkbox"
              value={day.id}
              checked={selectedDayIds.includes(day.id)}
              onChange={(event) => {
                const current = new Set(selectedDayIds);
                if (event.target.checked) {
                  current.add(day.id);
                } else {
                  current.delete(day.id);
                }
                onSelectedDayIdsChange([...current]);
              }}
            />
          </label>
        ))}
      </div>
    </div>
  );
}
