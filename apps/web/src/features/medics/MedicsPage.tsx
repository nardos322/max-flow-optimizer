import { useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { MedicSchema } from '@maxflow/contracts/v1/schemas';

import { useAppDispatch, useAppState } from '../../state/appState.js';
import { formatGuardDate } from '../../lib/guardDates.js';
import { PageSection, PrimaryButton } from '../../shared/ui/index.js';
import { getCoverageLimits } from '../draft/coverageLimits.js';
import { MedicFormPanel } from './components/MedicFormPanel.js';
import { MedicsList } from './components/MedicsList.js';
import type { MedicFormValues } from './types.js';

export function MedicsPage() {
  const { instanceDraft, availabilityReviewPeriodId, availabilityReviewDayId, requestedEditor, lastSolveResult } = useAppState();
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

  const reviewDay = instanceDraft.days.find(({ id }) => id === availabilityReviewDayId);
  const availableCount = reviewDay
    ? instanceDraft.medics.filter(({ id }) => availabilityByMedic.get(id)?.has(reviewDay.id)).length
    : 0;

  const limits = useMemo(() => reviewDay ? getCoverageLimits(instanceDraft) : null, [reviewDay, instanceDraft]);
  const periodLimit = availabilityReviewPeriodId && limits?.periodLimits.get(availabilityReviewPeriodId);
  const periodDateCount = availabilityReviewPeriodId
    ? instanceDraft.periods.find(({ id }) => id === availabilityReviewPeriodId)?.dayIds.length ?? 0
    : 0;
  const periodMedicCount = availabilityReviewPeriodId
    ? limits?.periodAvailableCounts.get(availabilityReviewPeriodId) ?? 0
    : 0;
  const periodHasMultipleDates = periodDateCount > 1;
  const canFixByMarkingAvailability = periodHasMultipleDates && periodMedicCount < periodDateCount;

  useEffect(() => {
    if (availabilityReviewPeriodId) reviewHeadingRef.current?.focus();
  }, [availabilityReviewPeriodId, availabilityReviewDayId]);

  return (
    <PageSection
      title="Médicos"
      actions={<PrimaryButton type="button" onClick={() => openMedic(null)}>Nuevo médico</PrimaryButton>}
      description="Gestiona el plantel y revisa la disponibilidad de cada médico."
    >
      {reviewDay ? (
        <section aria-labelledby="review-day-title" className="space-y-4 rounded-lg border border-slate-200 bg-white p-4 sm:p-5">
          <div>
            <h3 id="review-day-title" ref={reviewHeadingRef} tabIndex={-1} className="font-semibold text-slate-900">
              Disponibilidad para el {formatGuardDate(reviewDay.date, true)}
            </h3>
            <p role="status" className="mt-1 text-sm text-slate-700">
              {availableCount === 0
                ? 'Ningún médico tiene disponibilidad marcada para esta guardia.'
                : `${availableCount} ${availableCount === 1 ? 'médico disponible' : 'médicos disponibles'} para esta guardia.`}
            </p>
            {limits?.calendarLimit && <p className="mt-1 text-sm text-amber-900">{limits.calendarLimit}</p>}
            {periodLimit && <p className="mt-1 text-sm text-amber-900">
              {canFixByMarkingAvailability
                ? 'Para esta guardia alcanza con marcar a un médico que pueda trabajar. El período tiene varias fechas, así que cada fecha necesita un médico distinto.'
                : periodLimit}
            </p>}
            {availableCount > 0 && lastSolveResult?.feasible === false && !limits?.calendarLimit && !periodLimit && (
              <p className="mt-1 text-sm text-slate-700">
                Esta fecha tiene médicos disponibles. Revisa también las demás fechas: cada médico puede cubrir una guardia por período y tiene un máximo total en el calendario.
              </p>
            )}
          </div>
          <fieldset>
            <legend className="mb-2 text-sm font-medium text-slate-900">Marca quién puede trabajar ese día</legend>
            <div className="divide-y divide-slate-200">
              {instanceDraft.medics.map((medic) => (
                <label key={medic.id} className="flex min-h-11 cursor-pointer items-center gap-3 px-2 py-2 text-sm hover:bg-slate-50">
                  <input type="checkbox" className="h-4 w-4 shrink-0 accent-cyan-700"
                    checked={availabilityByMedic.get(medic.id)?.has(reviewDay.id) ?? false}
                    onChange={() => dispatch({ type: 'toggleAvailability', medicId: medic.id, dayId: reviewDay.id })} />
                  <span className="min-w-0 break-words">{medic.name} <span className="text-slate-600">({medic.id})</span></span>
                </label>
              ))}
            </div>
          </fieldset>
          <p className="text-sm text-slate-700">{lastSolveResult
              ? 'Marcar una casilla indica quién puede trabajar ese día. La asignación se calcula al generar el calendario.'
              : 'Disponibilidad actualizada en el borrador. Vuelve al Planificador y pulsa «Generar calendario» para comprobar si se cubren todas las guardias.'}</p>
          <PrimaryButton type="button" onClick={() => dispatch({ type: 'setActiveSection', section: 'planner' })}>
            Volver al planificador
          </PrimaryButton>
        </section>
      ) : availabilityReviewPeriodId ? (
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
          <div className="min-w-0 break-words text-sm">
            <h3 ref={reviewHeadingRef} tabIndex={-1} className="font-semibold text-amber-900">
              Revisar disponibilidad · {availabilityReviewPeriodId}
            </h3>
            <p className="mt-1 text-slate-700">
              Abre el nombre de un médico y marca las fechas en las que puede trabajar. Para cubrir dos fechas del mismo período hacen falta dos médicos distintos.
            </p>
          </div>
          <PrimaryButton tone="neutral" type="button" onClick={() => dispatch({ type: 'setActiveSection', section: 'medics' })}>
            Ver todos los periodos
          </PrimaryButton>
          <PrimaryButton type="button" onClick={() => dispatch({ type: 'setActiveSection', section: 'planner' })}>
            Volver al planificador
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

      {!reviewDay && (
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
      )}
    </PageSection>
  );
}
