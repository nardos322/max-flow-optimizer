import { useState } from 'react';
import type { SolveResponseV1 } from '@maxflow/contracts/v1';

import { downloadTextFile } from '../../../shared/browser/index.js';
import type { DayAssignmentRow } from '../../../types.js';
import { Field, Panel, PrimaryButton, SelectInput } from '../../../shared/ui/index.js';

export function AssignmentResultPanel({ assignmentRows }: { assignmentRows: DayAssignmentRow[] }) {
  const [periodId, setPeriodId] = useState('');
  const orderedRows = [...assignmentRows].sort(
    (left, right) => left.date.localeCompare(right.date) || left.dayId.localeCompare(right.dayId)
  );
  const periodIds = [...new Set(orderedRows.map((row) => row.periodId))];
  const visibleRows = periodId ? orderedRows.filter((row) => row.periodId === periodId) : orderedRows;

  return (
    <Panel
      title="Asignaciones"
      actions={
        <div className="min-w-0 w-full sm:w-72">
          <Field label="Filtrar por periodo">
            <SelectInput className="truncate" value={periodId} onChange={(event) => setPeriodId(event.target.value)}>
              <option value="">Todos los periodos</option>
              {periodIds.map((id) => <option key={id} value={id}>{id}</option>)}
            </SelectInput>
          </Field>
        </div>
      }
    >
      <table className="w-full table-fixed text-left text-sm">
        <thead className="text-slate-600">
          <tr>
            <th scope="col" className="w-28 pb-3 pr-2 font-medium">Fecha</th>
            <th scope="col" className="pb-3 pr-2 font-medium">Periodo</th>
            <th scope="col" className="pb-3 font-medium">Médico</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {visibleRows.map((row) => (
            <tr key={row.dayId}>
              <td className="py-3 pr-2 font-medium text-slate-900">{row.date || row.dayId}</td>
              <td className="break-words py-3 pr-2 text-slate-600">{row.periodId}</td>
              <td className="break-words py-3 text-slate-900">{row.medicName || row.medicId}</td>
            </tr>
          ))}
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
