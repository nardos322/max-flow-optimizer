import type { UseFormReturn } from 'react-hook-form';

import type { InstanceDraft } from '../../../types.js';
import { Field, SelectInput, TextInput } from '../../../shared/ui/index.js';
import type { DayFormValues } from '../types.js';

export function DayFormPanel({
  dayForm,
  fixedPeriodId,
  instanceDraft,
  onSubmit
}: {
  dayForm: UseFormReturn<DayFormValues>;
  fixedPeriodId?: string;
  instanceDraft: InstanceDraft;
  onSubmit: (values: DayFormValues) => void;
}) {
  return (
    <form id="calendar-editor" className="space-y-4" onSubmit={dayForm.handleSubmit(onSubmit)}>
      <Field label="Fecha" error={dayForm.formState.errors.date?.message}>
        <TextInput type="date" {...dayForm.register('date')} />
      </Field>

      {fixedPeriodId ? (
        <input type="hidden" {...dayForm.register('periodId')} value={fixedPeriodId} />
      ) : (
        <Field label="Período" error={dayForm.formState.errors.periodId?.message}>
          <SelectInput disabled={instanceDraft.periods.length === 0} {...dayForm.register('periodId')}>
            <option value="">Selecciona un periodo</option>
            {instanceDraft.periods.map((period) => (
              <option key={period.id} value={period.id}>
                {period.id}
              </option>
            ))}
          </SelectInput>
        </Field>
      )}
    </form>
  );
}
