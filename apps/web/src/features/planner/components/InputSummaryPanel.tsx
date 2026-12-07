import type { ChangeEvent, RefObject } from 'react';

import { describeIssue, type DraftIssue } from '../../draft/index.js';
import { useAppDispatch } from '../../../state/appState.js';
import type { InstanceDraft } from '../../../types.js';
import { Field, NumberInput, TextInput } from '../../../shared/ui/index.js';
import { getDraftRecovery } from '../draftRecovery.js';
import { SummaryStat } from './SummaryStat.js';

export function InputSummaryPanel({
  summaryRef,
  instanceDraft,
  draftIssues
}: {
  summaryRef: RefObject<HTMLDetailsElement>;
  instanceDraft: InstanceDraft;
  draftIssues: DraftIssue[];
}) {
  const dispatch = useAppDispatch();
  const draftIssue = draftIssues[0] ?? null;

  return (
    <details ref={summaryRef} className="rounded-lg border border-slate-200 bg-white px-4 py-3">
      <summary className="cursor-pointer text-sm font-semibold text-slate-900">Datos del borrador</summary>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <Field label="ID del borrador">
          <TextInput
            name="instanceId"
            value={instanceDraft.instanceId}
            onChange={(event) =>
              dispatch({
                type: 'setInstanceMeta',
                patch: { instanceId: event.target.value, maxDaysPerMedic: instanceDraft.maxDaysPerMedic }
              })
            }
          />
        </Field>
        <Field label="Máximo de guardias por médico">
          <NumberInput
            name="maxDaysPerMedic"
            min={0}
            value={instanceDraft.maxDaysPerMedic}
            onChange={(event: ChangeEvent<HTMLInputElement>) =>
              dispatch({
                type: 'setInstanceMeta',
                patch: {
                  instanceId: instanceDraft.instanceId,
                  maxDaysPerMedic: Number(event.target.value || '0')
                }
              })
            }
          />
        </Field>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <SummaryStat label="Periodos" value={instanceDraft.periods.length} />
        <SummaryStat label="Fechas" value={instanceDraft.days.length} />
        <SummaryStat label="Médicos" value={instanceDraft.medics.length} />
        <SummaryStat label="Pares médico–fecha disponibles" value={instanceDraft.availability.length} />
      </div>

      <div
        className={`mt-5 rounded-lg border px-4 py-3 text-sm ${
          draftIssue ? 'border-amber-200 bg-amber-50 text-amber-800' : 'border-emerald-200 bg-emerald-50 text-emerald-800'
        }`}
      >
        <p>{draftIssue ? getDraftRecovery(draftIssue, instanceDraft)?.message ?? describeIssue(draftIssue) : 'Listo para generar el calendario.'}</p>
        {draftIssues.length > 1 ? (
          <ul className="mt-3 list-disc space-y-1 pl-5 text-xs">
            {draftIssues.slice(1, 4).map((issue, index) => (
              <li key={`${issue.code}-${issue.path ?? 'root'}-${index}`}>
                {getDraftRecovery(issue, instanceDraft)?.message ?? describeIssue(issue)}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </details>
  );
}
