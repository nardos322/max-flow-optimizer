import { useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { MedicSchema } from '@maxflow/contracts/v1/schemas';

import { useAppDispatch, useAppState } from '../../state/appState.js';
import { PageSection, PrimaryButton } from '../../shared/ui/index.js';
import { MedicFormPanel } from './components/MedicFormPanel.js';
import { MedicsList } from './components/MedicsList.js';
import type { MedicFormValues } from './types.js';

export function MedicsPage() {
  const { instanceDraft, availabilityReviewPeriodId } = useAppState();
  const dispatch = useAppDispatch();
  const [editingMedicId, setEditingMedicId] = useState<string | null>(null);
  const reviewHeadingRef = useRef<HTMLHeadingElement>(null);

  const editingMedic = useMemo(
    () => instanceDraft.medics.find((medic) => medic.id === editingMedicId) ?? null,
    [editingMedicId, instanceDraft.medics]
  );

  const medicForm = useForm<MedicFormValues>({
    resolver: zodResolver(MedicSchema),
    defaultValues: {
      id: '',
      name: ''
    }
  });

  useEffect(() => {
    if (!editingMedic) {
      medicForm.reset({ id: '', name: '' });
      return;
    }

    medicForm.reset({
      id: editingMedic.id,
      name: editingMedic.name
    });
  }, [editingMedic, medicForm]);

  const availabilityByMedic = useMemo(() => {
    const availability = new Map(instanceDraft.medics.map((medic) => [medic.id, new Set<string>()]));
    for (const { medicId, dayId } of instanceDraft.availability) {
      availability.get(medicId)?.add(dayId);
    }
    return availability;
  }, [instanceDraft.availability, instanceDraft.medics]);

  useEffect(() => {
    if (availabilityReviewPeriodId) reviewHeadingRef.current?.focus();
  }, [availabilityReviewPeriodId]);

  return (
    <PageSection
      title="Médicos"
      description="Gestiona el plantel y revisa la disponibilidad de cada médico."
    >
      {availabilityReviewPeriodId ? (
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
          <div className="min-w-0 break-words text-sm">
            <h3 ref={reviewHeadingRef} tabIndex={-1} className="font-semibold text-amber-900">
              Revisar disponibilidad · {availabilityReviewPeriodId}
            </h3>
            <p className="mt-1 text-slate-700">Selecciona un médico para ver las fechas de este periodo.</p>
          </div>
          <PrimaryButton tone="neutral" type="button" onClick={() => dispatch({ type: 'setActiveSection', section: 'medics' })}>
            Ver todos los periodos
          </PrimaryButton>
        </section>
      ) : null}

      <MedicFormPanel
        editingMedic={editingMedic}
        medicForm={medicForm}
        onCancel={() => {
          setEditingMedicId(null);
          medicForm.reset({ id: '', name: '' });
        }}
        onSubmit={(values) => {
          dispatch({
            type: 'upsertMedic',
            medic: values
          });
          setEditingMedicId(null);
          medicForm.reset({ id: '', name: '' });
        }}
      />

      <MedicsList
        availabilityByMedic={availabilityByMedic}
        dispatch={dispatch}
        instanceDraft={instanceDraft}
        reviewPeriodId={availabilityReviewPeriodId}
        onEditMedic={setEditingMedicId}
      />
    </PageSection>
  );
}
