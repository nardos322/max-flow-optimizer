import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { DEFAULT_DOMAIN_LIMITS } from '@maxflow/domain';
import { zodResolver } from '@hookform/resolvers/zod';

import { getPeriodIdForDay } from '../draft/index.js';
import { useAppDispatch, useAppState } from '../../state/appState.js';
import { PageSection, PrimaryButton } from '../../shared/ui/index.js';
import { DayFormPanel } from './components/DayFormPanel.js';
import { DaysListPanel } from './components/DaysListPanel.js';
import { PeriodFormPanel } from './components/PeriodFormPanel.js';
import { PeriodsListPanel } from './components/PeriodsListPanel.js';
import { compareGuardDates } from '../../lib/guardDates.js';
import { dayFormSchema, type DayFormValues, type PeriodFormValues } from './types.js';

type Editor = { kind: 'period' | 'day'; id: string | null; fixedPeriodId?: string };

export function PeriodsPage() {
  const { instanceDraft, requestedEditor } = useAppState();
  const dispatch = useAppDispatch();
  const { periods, days } = instanceDraft;
  const [editor, setEditor] = useState<Editor | null>(null);
  const [notice, setNotice] = useState<{ message: string; periodId?: string; savedDay?: { id: string; periodId: string } } | null>(null);
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const dialog = useRef<HTMLDialogElement>(null);
  const periodForm = useForm<PeriodFormValues>();
  const dayForm = useForm<DayFormValues>({ resolver: zodResolver(dayFormSchema) });
  const editingPeriod = periods.find((period) => editor?.kind === 'period' && period.id === editor.id) ?? null;
  const editingDay = days.find((day) => editor?.kind === 'day' && day.id === editor.id) ?? null;
  const assigned = new Set(periods.flatMap((period) => period.dayIds));
  const unassigned = days.filter((day) => !assigned.has(day.id)).sort(compareGuardDates);

  useLayoutEffect(() => {
    if (editor) dialog.current?.showModal();
  }, [editor]);

  useLayoutEffect(() => {
    if (editor || !notice?.savedDay) return;
    const { id, periodId } = notice.savedDay;
    const block = document.getElementById(`calendar-period-${periodId}`);
    if (block instanceof HTMLDetailsElement) {
      block.open = true;
      document.getElementById(`calendar-day-${id}`)?.focus();
    }
  }, [editor, notice]);

  function openPeriod(id: string | null) {
    setNotice((previous) => previous?.savedDay ? null : previous);
    periodForm.reset({ id: id ?? '' });
    setSelectedDays(periods.find((period) => period.id === id)?.dayIds ?? []);
    setEditor({ kind: 'period', id });
  }

  function openDay(id: string | null, fixedPeriodId?: string) {
    setNotice((previous) => previous?.savedDay ? null : previous);
    const day = days.find((item) => item.id === id);
    dayForm.reset({
      endDate: '',
      date: day?.date ?? '',
      periodId: day ? getPeriodIdForDay(periods, day.id) ?? '' : fixedPeriodId ?? periods[0]?.id ?? ''
    });
    setEditor({ kind: 'day', id, fixedPeriodId });
  }

  useEffect(() => {
    if (requestedEditor?.kind === 'period') openPeriod(requestedEditor.id);
    else if (requestedEditor?.kind === 'day') openDay(requestedEditor.id, requestedEditor.fixedPeriodId);
    else return;
    dispatch({ type: 'draftEditorOpened' });
  }, [requestedEditor]);

  function savePeriod({ id }: PeriodFormValues) {
    dispatch({ type: 'upsertPeriod', previousId: editingPeriod?.id, period: { id, dayIds: selectedDays } });
    setNotice(editingPeriod ? { message: 'Cambios del período guardados.' } : { message: `Período ${id} creado.`, periodId: id });
    dialog.current?.close();
  }

  function saveDay({ date, endDate, periodId }: DayFormValues) {
    const last = endDate || date;
    const duplicate = days.find((day) => day.date >= date && day.date <= last && day.id !== editingDay?.id);
    if (duplicate) {
      const owner = getPeriodIdForDay(periods, duplicate.id);
      const message = owner ? `La fecha ${duplicate.date} ya pertenece al período ${owner}.` : `La fecha ${duplicate.date} ya está cargada.`;
      dayForm.setError('date', { message }, { shouldFocus: true });
      return;
    }

    let firstId = editingDay?.id ?? date;
    let message = `Fecha ${date} actualizada en ${periodId}.`;
    if (editingDay) {
      dispatch({ type: 'upsertDay', day: { id: firstId, date }, periodId });
    } else {
      const dayMs = 86_400_000;
      const start = Date.parse(date);
      const count = (Date.parse(last) - start) / dayMs + 1;
      if (days.length + count > DEFAULT_DOMAIN_LIMITS.maxDays) {
        dayForm.setError('endDate', { message: `El borrador admite hasta ${DEFAULT_DOMAIN_LIMITS.maxDays} fechas.` });
        return;
      }
      const used = new Set([...days.map((day) => day.id), ...assigned, ...instanceDraft.availability.map((pair) => pair.dayId)]);
      const additions = Array.from({ length: count }, (_, index) => {
        const value = new Date(start + index * dayMs).toISOString().slice(0, 10);
        let id = value;
        for (let suffix = 2; used.has(id); suffix++) id = `${value}-${suffix}`;
        used.add(id);
        return { id, date: value };
      });
      dispatch({ type: 'replaceDraft', draft: {
        ...instanceDraft,
        days: [...days, ...additions],
        periods: periods.map((period) => period.id === periodId
          ? { ...period, dayIds: [...period.dayIds, ...additions.map((day) => day.id)] } : period)
      } });
      firstId = additions[0].id;
      message = count === 1 ? `Fecha ${date} creada en ${periodId}.` : `${count} fechas agregadas a ${periodId}.`;
    }
    setNotice({ message, savedDay: { id: firstId, periodId } });
    dialog.current?.close();
  }

  const isPeriod = editor?.kind === 'period';
  const action = isPeriod ? 'período' : 'fecha';
  const title = editor && editor.id !== null ? `Editar ${action} ${editingDay?.date ?? editor.id}` : isPeriod ? 'Nuevo período' : editor?.fixedPeriodId ? `Agregar fecha a ${editor.fixedPeriodId}` : 'Nueva fecha';

  return (
    <PageSection title="Periodos" description="Consultá las guardias por bloque y organizá las fechas que necesitás cubrir."
      actions={<>
        <PrimaryButton type="button" onClick={() => openPeriod(null)}>Nuevo período</PrimaryButton>
        <PrimaryButton type="button" tone="secondary" disabled={!periods.length} onClick={() => openDay(null)}>Nueva fecha</PrimaryButton>
      </>}
    >
      {notice && (!notice.periodId || periods.some((period) => period.id === notice.periodId)) && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg bg-cyan-50 p-3">
          <span role="status">{notice.message}</span>
          {notice.periodId && <PrimaryButton type="button" tone="neutral" onClick={() => openDay(null, notice.periodId)}>Agregar fecha</PrimaryButton>}
        </div>
      )}
      <PeriodsListPanel dispatch={dispatch} instanceDraft={instanceDraft} onAddDay={(periodId) => openDay(null, periodId)} onEditPeriod={openPeriod} onEditDay={openDay} />
      {unassigned.length > 0 && <DaysListPanel availability={instanceDraft.availability} days={unassigned} dispatch={dispatch} onEditDay={openDay} />}
      {editor && (
        <dialog ref={dialog} onClose={() => setEditor(null)} aria-labelledby="calendar-editor-title"
          className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-auto rounded-lg p-0 shadow-panel backdrop:bg-slate-900/50">
          <div className="space-y-4 p-5">
            <h3 id="calendar-editor-title" className="text-lg font-semibold">{title}</h3>
            {isPeriod && !editingPeriod && <p className="text-sm text-slate-600">Después podés agregarle fechas.</p>}
            {isPeriod ? (
              <PeriodFormPanel assignableDays={days.filter((day) => !assigned.has(day.id) || editingPeriod?.dayIds.includes(day.id))}
                editingPeriod={editingPeriod} instanceDraft={instanceDraft} periodForm={periodForm}
                selectedDayIds={selectedDays} onSelectedDayIdsChange={setSelectedDays} onSubmit={savePeriod} />
            ) : (
              <DayFormPanel editing={Boolean(editingDay)} dayForm={dayForm} fixedPeriodId={editor.fixedPeriodId} instanceDraft={instanceDraft} onSubmit={saveDay} />
            )}
          </div>
          <div className="sticky bottom-0 flex flex-wrap justify-end gap-2 border-t bg-white p-4">
            <PrimaryButton type="button" tone="neutral" onClick={() => dialog.current?.close()}>Cancelar</PrimaryButton>
            <PrimaryButton type="submit" form="calendar-editor" disabled={!isPeriod && !periods.length}>
              {editor.id !== null ? 'Guardar' : 'Crear'} {!isPeriod && dayForm.watch('endDate') ? 'fechas' : action}
            </PrimaryButton>
          </div>
        </dialog>
      )}
    </PageSection>
  );
}
