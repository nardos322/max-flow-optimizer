import { useState } from 'react';
import type { SolveResponseV1 } from '@maxflow/contracts/v1';

import { downloadTextFile } from '../../../shared/browser/index.js';
import { formatGuardDateWithWeekday } from '../../../lib/guardDates.js';
import type { DayAssignmentRow } from '../../../types.js';
import { Field, Panel, PrimaryButton, SelectInput } from '../../../shared/ui/index.js';

export function AssignmentResultPanel({ assignmentRows }: { assignmentRows: DayAssignmentRow[] }) {
  const [periodId, setPeriodId] = useState('');
  const [medicId, setMedicId] = useState('');
  const orderedRows = [...assignmentRows].sort(
    (left, right) => left.date.localeCompare(right.date) || left.dayId.localeCompare(right.dayId)
  );
  const periodIds = [...new Set(orderedRows.map((row) => row.periodId))];
  const medicOptions = [...new Map(orderedRows.map((row) => [row.medicId, row.medicName || row.medicId]))]
    .sort(([, left], [, right]) => left.localeCompare(right, 'es'));
  const nameCounts = new Map<string, number>();
  for (const [, name] of medicOptions) {
    nameCounts.set(name, (nameCounts.get(name) ?? 0) + 1);
  }
  const medicLabels = new Map(medicOptions.map(([id, name]) => [
    id, nameCounts.get(name) === 1 ? name : `${name} (${id})`
  ]));
  const visibleRows = orderedRows.filter((row) =>
    (!periodId || row.periodId === periodId) && (!medicId || row.medicId === medicId)
  );

  return (
    <Panel
      title="Asignaciones"
      actions={
        <div className="grid w-full min-w-0 gap-3 sm:w-96 sm:grid-cols-2">
          <Field label="Filtrar por período">
            <SelectInput className="truncate" value={periodId} onChange={(event) => setPeriodId(event.target.value)}>
              <option value="">Todos los períodos</option>
              {periodIds.map((id) => <option key={id} value={id}>{id}</option>)}
            </SelectInput>
          </Field>
          <Field label="Filtrar por médico">
            <SelectInput className="truncate" value={medicId} onChange={(event) => setMedicId(event.target.value)}>
              <option value="">Todos los médicos</option>
              {[...medicLabels].map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </SelectInput>
          </Field>
        </div>
      }
    >
      <table className="w-full table-fixed text-left text-sm">
        <thead className="text-slate-600">
          <tr>
            <th scope="col" className="w-28 pb-3 pr-2 font-medium">Fecha</th>
            <th scope="col" className="pb-3 pr-2 font-medium">Período</th>
            <th scope="col" className="pb-3 font-medium">Médico</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {visibleRows.map((row) => (
            <tr key={row.dayId}>
              <td className="py-3 pr-2 font-medium text-slate-900">
                {row.date
                  ? <time dateTime={row.date} title={row.date}>{formatGuardDateWithWeekday(row.date)}</time>
                  : row.dayId}
              </td>
              <td className="break-words py-3 pr-2 text-slate-600">{row.periodId}</td>
              <td className="break-words py-3 text-slate-900">{medicLabels.get(row.medicId)}</td>
            </tr>
          ))}
          {visibleRows.length === 0 ? (
            <tr>
              <td colSpan={3} className="py-3 text-slate-600">Sin asignaciones para esta selección.</td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </Panel>
  );
}

export function ResultExports({ result, csvContent }: { result: SolveResponseV1; csvContent: string | null }) {
  const filename = result.instanceId ?? 'solve-result';

  return (
    <div className="flex flex-wrap gap-2">
      <PrimaryButton
        type="button"
        tone="neutral"
        onClick={() => downloadTextFile(filename + '.json', JSON.stringify(result, null, 2), 'application/json')}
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
  );
}
