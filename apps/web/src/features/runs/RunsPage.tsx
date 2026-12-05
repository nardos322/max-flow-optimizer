import { useCallback, useEffect, useRef, useState } from 'react';

import type { RunDetailV1, RunStatusV1 } from '@maxflow/contracts/v1';

import { getRun, listRuns } from '../../lib/api.js';
import { downloadTextFile } from '../../shared/browser/index.js';
import { Badge, EmptyState, PageSection, Panel, PrimaryButton, SelectInput } from '../../shared/ui/index.js';
import { useAppDispatch, useAppState } from '../../state/appState.js';
import type { ApiErrorDetails } from '../../types.js';
import { buildRunCsvContent } from '../planner/exportResult.js';

const PAGE_SIZE = 20;
const statusLabels: Record<RunStatusV1, string> = {
  feasible: 'Factible',
  infeasible: 'Infactible',
  error: 'Error'
};

const statusOptions: { value: RunStatusV1 | 'all'; label: string }[] = [
  { value: 'all', label: 'Todos' },
  { value: 'feasible', label: 'Factibles' },
  { value: 'infeasible', label: 'Infactibles' },
  { value: 'error', label: 'Errores' }
];

export function RunsPage() {
  const state = useAppState();
  const dispatch = useAppDispatch();
  const listRequest = useRef(0);
  const detailRequest = useRef(0);
  const detailRegion = useRef<HTMLElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const filter = useRef<HTMLSelectElement>(null);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [failedId, setFailedId] = useState<string | null>(null);

  const loadRuns = useCallback(async () => {
    const request = ++listRequest.current;
    dispatch({ type: 'beginLoadRuns' });
    try {
      const result = await listRuns({
        limit: PAGE_SIZE,
        offset: state.runsOffset,
        status: state.runsFilterStatus
      });
      if (request === listRequest.current) dispatch({ type: 'loadRunsSuccess', result });
    } catch (error) {
      if (request === listRequest.current) dispatch({ type: 'loadRunsError', error: normalizeApiError(error) });
    }
  }, [dispatch, state.runsFilterStatus, state.runsOffset]);

  useEffect(() => {
    void loadRuns();
    return () => {
      listRequest.current++;
      detailRequest.current++;
    };
  }, [loadRuns]);

  async function openRun(runId: string, button: HTMLButtonElement) {
    const request = ++detailRequest.current;
    opener.current = button;
    dispatch({ type: 'clearSelectedRun' });
    setOpeningId(runId);
    setFailedId(null);
    try {
      const detail = await getRun(runId);
      if (request !== detailRequest.current) return;
      dispatch({ type: 'selectRun', run: detail });
    } catch {
      if (request === detailRequest.current) setFailedId(runId);
    } finally {
      if (request === detailRequest.current) setOpeningId(null);
    }
  }

  useEffect(() => {
    if (state.selectedRun && opener.current && !openingId && !failedId) {
      detailRegion.current?.focus();
      detailRegion.current?.scrollIntoView({ block: 'start' });
    }
  }, [state.selectedRun, openingId, failedId]);

  function closeDetail() {
    dispatch({ type: 'clearSelectedRun' });
    (opener.current?.isConnected ? opener.current : filter.current)?.focus();
    opener.current = null;
  }

  function clearSelection() {
    dispatch({ type: 'clearSelectedRun' });
    detailRequest.current++;
    opener.current = null;
    setOpeningId(null);
    setFailedId(null);
  }

  const items = state.runsList?.items ?? [];
  const total = state.runsList?.pagination.total ?? 0;
  const showList = !state.isLoadingRuns && !state.runsError && state.runsList !== null;

  return (
    <PageSection
      title="Historial"
      description="Revisa las guardias cubiertas en cada corrida y recupera su borrador."
      actions={
        <PrimaryButton type="button" tone="neutral" disabled={state.isLoadingRuns} onClick={loadRuns}>
          Actualizar
        </PrimaryButton>
      }
    >
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <Panel
          title="Corridas"
          subtitle="Las más recientes aparecen primero."
          actions={
            <label className="min-w-44 text-sm text-slate-700">
              <span className="sr-only">Filtrar por estado</span>
              <SelectInput
                ref={filter}
                value={state.runsFilterStatus}
                onChange={(event) => {
                  clearSelection();
                  dispatch({ type: 'setRunsFilterStatus', status: event.target.value as RunStatusV1 | 'all' });
                }}
              >
                {statusOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </SelectInput>
            </label>
          }
        >
          {state.runsError ? (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              No se pudo cargar el historial. Pulsa Actualizar para volver a intentarlo.
            </p>
          ) : null}
          {state.isLoadingRuns ? <p role="status" className="text-sm text-slate-600">Cargando historial…</p> : null}
          {showList && items.length === 0 ? (
            <EmptyState
              title={state.runsFilterStatus === 'all' ? 'Sin corridas' : 'Sin corridas con este estado'}
              message={state.runsFilterStatus === 'all'
                ? 'Las corridas guardadas aparecerán aquí.'
                : 'Elige otro estado o selecciona Todos para ver las corridas guardadas.'}
            />
          ) : null}
          {showList && items.length > 0 ? (
            <ul className="divide-y divide-slate-200">
              {items.map((run) => (
                <li key={run.runId} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                  <div className="min-w-0 space-y-1">
                    <p className="break-all font-semibold text-slate-900">Borrador {run.instanceId}</p>
                    <time className="block text-slate-600" dateTime={run.createdAt}>{formatDateTime(run.createdAt)}</time>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={run.status}>{statusLabels[run.status]}</Badge>
                      <span className="text-slate-700">{coverage(run.status, run.maxFlow, run.requiredFlow)}</span>
                    </div>
                  </div>
                  <PrimaryButton
                    type="button"
                    tone="neutral"
                    aria-label={`Abrir corrida de ${run.instanceId} del ${formatDateTime(run.createdAt)}`}
                    onClick={(event) => void openRun(run.runId, event.currentTarget)}
                  >
                    {openingId === run.runId ? 'Abriendo…' : 'Abrir'}
                  </PrimaryButton>
                  {failedId === run.runId ? (
                    <p role="alert" className="w-full text-red-800">No se pudo abrir esta corrida. Pulsa Abrir para reintentar.</p>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : null}
          {showList && (total > 0 || state.runsOffset > 0) ? (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 text-sm text-slate-600">
              <span>{items.length ? `${state.runsOffset + 1}–${state.runsOffset + items.length} de ${total}` : '0 corridas'}</span>
              <div className="flex gap-2">
                {(['Anterior', 'Siguiente'] as const).map((label) => {
                  const previous = label === 'Anterior';
                  return (
                    <PrimaryButton
                      key={label}
                      type="button"
                      tone="neutral"
                      disabled={previous ? state.runsOffset === 0 : state.runsOffset + PAGE_SIZE >= total}
                      onClick={() => {
                        clearSelection();
                        filter.current?.focus();
                        dispatch({ type: 'setRunsOffset', offset: state.runsOffset + (previous ? -PAGE_SIZE : PAGE_SIZE) });
                      }}
                    >
                      {label}
                    </PrimaryButton>
                  );
                })}
              </div>
            </div>
          ) : null}
        </Panel>

        <section ref={detailRegion} aria-label="Detalle de la corrida" tabIndex={-1} className="min-w-0 self-start rounded-lg">
          {state.selectedRun ? (
            <RunDetailPanel key={state.selectedRun.runId} run={state.selectedRun} onClose={closeDetail} />
          ) : openingId ? (
            <Panel title="Detalle">
              <p role="status" className="text-sm text-slate-600">Cargando corrida…</p>
            </Panel>
          ) : (
            <Panel title="Detalle">
              <EmptyState title="Sin selección" message="Abre una corrida para revisar su resultado y recuperar el borrador." />
            </Panel>
          )}
        </section>
      </div>
    </PageSection>
  );
}

function RunDetailPanel({ run, onClose }: { run: RunDetailV1; onClose: () => void }) {
  const dispatch = useAppDispatch();
  const csvContent = run.status === 'error' ? null : buildRunCsvContent(run);
  const filename = `${run.instanceId}-${run.runId}`;
  return (
    <Panel
      title={`Borrador ${run.instanceId}`}
      subtitle={formatDateTime(run.createdAt)}
      actions={<Badge tone={run.status}>{statusLabels[run.status]}</Badge>}
      className="break-words"
    >
      <div className="space-y-4 text-sm">
        <p className="text-base font-semibold text-slate-900">
          {coverage(run.status, run.response.maxFlow, run.response.requiredFlow)}
        </p>
        <div className="flex flex-wrap gap-2">
          <PrimaryButton type="button" onClick={() => dispatch({ type: 'restoreRunDraft', run })}>
            Usar como borrador
          </PrimaryButton>
          <PrimaryButton type="button" tone="neutral" onClick={onClose}>Cerrar</PrimaryButton>
        </div>
        <div className="flex flex-wrap gap-2">
          <PrimaryButton
            type="button"
            tone="neutral"
            onClick={() => downloadTextFile(filename + '.json', JSON.stringify(run, null, 2), 'application/json')}
          >
            Exportar JSON
          </PrimaryButton>
          {csvContent ? (
            <PrimaryButton
              type="button"
              tone="neutral"
              onClick={() => downloadTextFile(filename + '.csv', csvContent, 'text/csv')}
            >
              Exportar CSV
            </PrimaryButton>
          ) : null}
        </div>
        <details className="rounded-lg border border-slate-200 bg-white px-4 py-3">
          <summary className="cursor-pointer text-sm font-semibold text-slate-900">Detalles técnicos</summary>
          <p className="mt-4 text-slate-600">ID de corrida <span className="font-medium text-slate-900">{run.runId}</span></p>
          <pre tabIndex={0} aria-label="Datos completos de la corrida en JSON" className="mt-2 max-h-72 overflow-auto rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
            {JSON.stringify(run, null, 2)}
          </pre>
        </details>
      </div>
    </Panel>
  );
}

function coverage(status: RunStatusV1, covered: number, required: number): string {
  return status === 'error' ? 'No se pudo calcular la cobertura.' : `${covered} de ${required} guardias cubiertas`;
}

function formatDateTime(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('es');
}

function normalizeApiError(error: unknown): ApiErrorDetails {
  if (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    'message' in error &&
    'requestId' in error &&
    'timestamp' in error
  ) {
    return error as ApiErrorDetails;
  }

  return {
    requestId: 'client',
    timestamp: new Date().toISOString(),
    code: 'INTERNAL_ERROR',
    message: 'No se pudo cargar el historial.'
  };
}
