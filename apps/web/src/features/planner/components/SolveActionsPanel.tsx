import type { OptimizationObjectiveV1 } from '@maxflow/contracts/v1';

import { describeIssue, type DraftIssue } from '../../draft/index.js';
import type { ApiErrorDetails } from '../../../types.js';
import { Field, Panel, PrimaryButton, SelectInput } from '../../../shared/ui/index.js';

export function SolveActionsPanel({
  draftIssue,
  recovery,
  onRecover,
  isSolving,
  lastSolveError,
  optimizationObjective,
  onOptimizationObjectiveChange,
  onRunSolve
}: {
  draftIssue: DraftIssue | null;
  recovery: { message: string; label: string } | null;
  onRecover: () => void;
  isSolving: boolean;
  lastSolveError: ApiErrorDetails | null;
  optimizationObjective: OptimizationObjectiveV1;
  onOptimizationObjectiveChange: (objective: OptimizationObjectiveV1) => void;
  onRunSolve: () => void;
}) {
  return (
    <Panel title="Resolución">
      <div className="flex flex-wrap items-end gap-3">
        <Field label="Modo de resolución">
          <SelectInput
            value={optimizationObjective}
            onChange={(event) => onOptimizationObjectiveChange(event.target.value as OptimizationObjectiveV1)}
            disabled={isSolving}
          >
            <option value="none">Factibilidad</option>
            <option value="fairness">Equidad</option>
          </SelectInput>
        </Field>

        <PrimaryButton type="button" disabled={Boolean(draftIssue) || isSolving} onClick={onRunSolve}>
          {isSolving ? 'Resolviendo…' : optimizationObjective === 'fairness' ? 'Resolver con equidad' : 'Resolver instancia'}
        </PrimaryButton>
      </div>

      {draftIssue ? (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="min-w-0 break-words text-sm text-amber-800">{recovery?.message ?? describeIssue(draftIssue)}</p>
          {recovery ? (
            <PrimaryButton type="button" tone="neutral" onClick={onRecover}>{recovery.label}</PrimaryButton>
          ) : null}
        </div>
      ) : null}
      {lastSolveError ? (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          <p role="alert" className="font-semibold">No se pudo resolver el calendario.</p>
          <details className="mt-2">
            <summary className="cursor-pointer font-medium">Detalles técnicos</summary>
            <p className="mt-2 break-words">{lastSolveError.code}: {lastSolveError.message}</p>
            <p className="break-all text-xs">requestId: {lastSolveError.requestId}</p>
          </details>
        </div>
      ) : null}
    </Panel>
  );
}
