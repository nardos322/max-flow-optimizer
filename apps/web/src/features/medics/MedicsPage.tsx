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
  const { instanceDraft, availabilityReviewPeriodId, availabilityReviewDayId, requestedEditor } = useAppState();
  const dispatch = useAppDispatch();
  const [editingMedicId, setEditingMedicId] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [expandedMedicId, setExpandedMedicId] = useState<string | null>(null);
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

  function openMedic(id: string | null) {
    const medic = instanceDraft.medics.find((item) => item.id === id);
    setEditingMedicId(id);
    if (medic) {
      medicForm.reset(medic);
    } else {
      const used = new Set([...instanceDraft.medics.map((item) => item.id), ...instanceDraft.availability.map((pair) => pair.medicId)]);
      let number = 1;
      while (used.has(`m${number}`)) number++;
      medicForm.reset({ id: `m${number}`, name: '' });
    }
    dialog.current?.showModal();
    medicForm.setFocus('name');
  }

  useEffect(() => {
    if (requestedEditor?.kind === 'medic') {
      openMedic(requestedEditor.id);
      dispatch({ type: 'draftEditorOpened' });
    }
  }, [requestedEditor]);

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
      actions={<PrimaryButton type="button" onClick={() => openMedic(null)}>Nuevo médico</PrimaryButton>}
      description="Gestiona el plantel y revisa la disponibilidad de cada médico."
    >
      {availabilityReviewPeriodId ? (
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
          <div className="min-w-0 break-words text-sm">
            <h3 ref={reviewHeadingRef} tabIndex={-1} className="font-semibold text-amber-900">
              Revisar disponibilidad · {availabilityReviewPeriodId}
            </h3>
            <p className="mt-1 text-slate-700">
              {availabilityReviewDayId
                ? `Revisa quién está disponible el ${instanceDraft.days.find(({ id }) => id === availabilityReviewDayId)?.date ?? availabilityReviewDayId}.`
                : 'Selecciona un médico para ver las fechas de este período.'}
            </p>
          </div>
          <PrimaryButton tone="neutral" type="button" onClick={() => dispatch({ type: 'setActiveSection', section: 'medics' })}>
            Ver todos los periodos
          </PrimaryButton>
        </section>
      ) : null}

      <dialog ref={dialog} aria-labelledby="medic-editor-title"
        className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-auto rounded-lg p-5 shadow-panel backdrop:bg-slate-900/50">
        <h3 id="medic-editor-title" className="mb-4 text-lg font-semibold">{editingMedic ? 'Editar médico' : 'Nuevo médico'}</h3>
        <MedicFormPanel editingMedic={editingMedic} medicForm={medicForm}
          onCancel={() => dialog.current?.close()}
          onSubmit={(medic) => {
            dispatch({ type: 'upsertMedic', medic });
            setExpandedMedicId(medic.id);
            dialog.current?.close();
          }} />
      </dialog>

      <MedicsList
        availabilityByMedic={availabilityByMedic}
        dispatch={dispatch}
        instanceDraft={instanceDraft}
        reviewPeriodId={availabilityReviewPeriodId}
        reviewDayId={availabilityReviewDayId}
        expandedMedicId={expandedMedicId}
        onToggleMedic={(id) => setExpandedMedicId(expandedMedicId === id ? null : id)}
        onEditMedic={openMedic}
      />
    </PageSection>
  );
}
