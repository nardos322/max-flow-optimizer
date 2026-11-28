import type { SolveResponseV1 } from '@maxflow/contracts/v1';

export function OptimizationPanel({ optimization }: { optimization: NonNullable<SolveResponseV1['optimization']> }) {
  const { maxAssignedDays, loadByMedic } = optimization;
  const scale = Math.max(1, maxAssignedDays);

  return (
    <ul
      aria-label="Reparto de guardias por médico"
      className="mt-4 grid gap-x-6 gap-y-2 border-t border-emerald-200 pt-4 sm:grid-cols-2"
    >
      {loadByMedic.map((load) => (
        <li
          key={load.medicId}
          className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto] items-center gap-2 text-sm"
        >
          <span className="break-words text-slate-800">{load.medicName}</span>
          <span aria-hidden="true" className="h-2 rounded-full bg-emerald-100">
            <span
              className="block h-full rounded-full bg-emerald-600"
              style={{ width: `${(100 * load.assignedDays) / scale}%` }}
            />
          </span>
          <span className="text-right font-semibold tabular-nums text-emerald-900">{load.assignedDays}</span>
        </li>
      ))}
    </ul>
  );
}
