import { useRef } from 'react';

import { getDraftRecovery } from './draftRecovery.js';
import { getDraftIssues } from '../draft/index.js';
import { buildAssignmentRows } from './assignmentRows.js';
import { buildCsvContent } from './exportResult.js';
import { useAppDispatch, useAppState } from '../../state/appState.js';
import { Badge, PageSection } from '../../shared/ui/index.js';
import { AssignmentResultPanel, ResultExports } from './components/AssignmentResultPanel.js';
import { DiagnosticsPanel } from './components/DiagnosticsPanel.js';
import { InputSummaryPanel } from './components/InputSummaryPanel.js';
import { MetricsPanel } from './components/MetricsPanel.js';
import { OptimizationPanel } from './components/OptimizationPanel.js';
import { SolveActionsPanel } from './components/SolveActionsPanel.js';
import { useSolveDraft } from './hooks/useSolveDraft.js';

export function PlannerPage() {
  const state = useAppState();
  const dispatch = useAppDispatch();
  const { runSolve } = useSolveDraft();
  const draftIssues = getDraftIssues(state.instanceDraft);
  const summaryRef = useRef<HTMLDetailsElement>(null);
  const draftIssue = draftIssues[0] ?? null;
  const recovery = draftIssue && getDraftRecovery(draftIssue, state.instanceDraft);

  function focusDraftField(field: 'instanceId' | 'maxDaysPerMedic') {
    const summary = summaryRef.current;
    if (!summary) return;
    summary.open = true;
    summary.querySelector<HTMLInputElement>(`input[name="${field}"]`)?.focus();
  }

  function openRecovery() {
    if (!recovery) return;
    const { target } = recovery;
    if (target.kind === 'metadata') {
      focusDraftField(target.field);
    } else {
      // The dialog restores focus to this persistent way back to the Planner on close.
      document.getElementById('nav-planner')?.focus();
      dispatch({ type: 'openDraftEditor', editor: target });
    }
  }

  const isSolving = state.activeSolveId !== null;
  const result = isSolving || state.lastSolveError ? null : state.lastSolveResult;
  const optimization = result?.optimization;
  const loadRange = optimization && (
    optimization.minAssignedDays === optimization.maxAssignedDays
      ? String(optimization.maxAssignedDays)
      : `${optimization.minAssignedDays}–${optimization.maxAssignedDays}`
  );
  const status = state.lastSolveError
    ? { tone: 'error', label: 'Error' } as const
    : isSolving
      ? { tone: 'draft', label: 'Generando calendario' } as const
      : result?.feasible
        ? { tone: 'feasible', label: 'Cobertura completa' } as const
        : result
          ? { tone: 'infeasible', label: 'Quedan guardias sin cubrir' } as const
          : { tone: 'draft', label: 'Borrador' } as const;

  return (
    <PageSection
      title="Planificador"
      description="Genera el calendario y revisa la cobertura de guardias."
      actions={<span role="status"><Badge tone={status.tone}>{status.label}</Badge></span>}
    >
      <InputSummaryPanel summaryRef={summaryRef} instanceDraft={state.instanceDraft} draftIssues={draftIssues} />
      <SolveActionsPanel
        draftIssue={draftIssue}
        recovery={recovery}
        onRecover={openRecovery}
        isSolving={isSolving}
        lastSolveError={state.lastSolveError}
        optimizationObjective={state.optimizationObjective}
        onOptimizationObjectiveChange={(objective) => dispatch({ type: 'setOptimizationObjective', objective })}
        onRunSolve={runSolve}
      />

      {result ? (
        <>
          <section
            className={`rounded-lg border p-4 sm:p-5 ${result.feasible ? 'border-emerald-200 bg-emerald-50' : 'border-amber-200 bg-amber-50'}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className={`text-xl font-semibold ${result.feasible ? 'text-emerald-900' : 'text-amber-900'}`}>
                  {result.maxFlow} de {result.requiredFlow} guardias cubiertas
                </h3>
                {optimization ? (
                  <h4 className="mt-1 font-medium text-emerald-900">
                    {loadRange} {loadRange === '1' ? 'guardia' : 'guardias'} por médico
                  </h4>
                ) : null}
              </div>
              <ResultExports result={result} csvContent={buildCsvContent(state.instanceDraft, result)} />
            </div>
            {optimization ? <OptimizationPanel optimization={optimization} /> : null}
            {!result.feasible ? (
              <DiagnosticsPanel
                result={result}
                draft={state.instanceDraft}
                onReviewMaximum={() => focusDraftField('maxDaysPerMedic')}
                onAddMedic={() => dispatch({ type: 'openDraftEditor', editor: { kind: 'medic', id: null } })}
                onReviewRoster={() => dispatch({ type: 'setActiveSection', section: 'medics' })}
                onReviewPeriod={(periodId, dayId) => dispatch({ type: 'reviewAvailability', periodId, dayId })}
              />
            ) : null}
          </section>
          {result.feasible ? <AssignmentResultPanel assignmentRows={buildAssignmentRows(state.instanceDraft, result)} /> : null}
          <MetricsPanel result={result} objective={state.optimizationObjective} />
        </>
      ) : null}
    </PageSection>
  );
}
