import type { UseFormReturn } from 'react-hook-form';

import type { InstanceDraft } from '../../../types.js';
import { Field, PrimaryButton, TextInput } from '../../../shared/ui/index.js';
import type { MedicFormValues } from '../types.js';

export function MedicFormPanel({
  editingMedic,
  medicForm,
  onCancel,
  onSubmit
}: {
  editingMedic: InstanceDraft['medics'][number] | null;
  medicForm: UseFormReturn<MedicFormValues>;
  onCancel: () => void;
  onSubmit: (values: MedicFormValues) => void;
}) {
  return (
    <form className="space-y-4" onSubmit={medicForm.handleSubmit(onSubmit)}>
        <Field label="Nombre" error={medicForm.formState.errors.name?.message}>
          <TextInput placeholder="Ana" {...medicForm.register('name', { setValueAs: (value: string) => value.trim() })} />
        </Field>
        <div className="flex justify-end gap-2">
          <PrimaryButton type="button" tone="neutral" onClick={onCancel}>Cancelar</PrimaryButton>
          <PrimaryButton type="submit">{editingMedic ? 'Guardar médico' : 'Crear médico'}</PrimaryButton>
        </div>
      </form>
  );
}
