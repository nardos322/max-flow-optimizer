import type { SolveResponseV1 } from '@maxflow/contracts/v1';

export function MetricsPanel({ result }: { result: SolveResponseV1 }) {
  const items = [
    { label: 'Nodos del grafo', value: result.stats.nodes },
    { label: 'Aristas del grafo', value: result.stats.edges },
    { label: 'Tiempo del motor', value: result.stats.runtimeMs + ' ms' },
    ...(result.optimization ? [
      { label: 'Objetivo', value: result.optimization.objective },
      { label: 'Diferencia de carga (spread)', value: result.optimization.spread },
      { label: 'Puntuación (score)', value: result.optimization.score },
      { label: 'Costo total', value: result.optimization.totalCost }
    ] : []),
    ...(result.runId ? [{ label: 'ID de corrida', value: result.runId }] : []),
    ...(result.createdAt ? [{ label: 'Fecha de corrida', value: result.createdAt }] : [])
  ];

  return (
    <details className="rounded-lg border border-slate-200 bg-white px-4 py-3">
      <summary className="cursor-pointer text-sm font-semibold text-slate-900">Detalles técnicos</summary>
      <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
        {items.map(({ label, value }) => (
          <div key={label} className="min-w-0">
            <dt className="text-slate-600">{label}</dt>
            <dd className="break-words font-medium text-slate-900">{value}</dd>
          </div>
        ))}
      </dl>
      {!result.feasible ? (
        <div className="mt-4 text-sm">
          <h4 className="font-medium text-slate-900">Diagnóstico del motor</h4>
          <pre
            tabIndex={0}
            aria-label="Diagnóstico completo"
            className="mt-2 max-h-72 overflow-auto rounded-lg bg-slate-50 p-3 text-xs text-slate-700"
          >
            {JSON.stringify(result.diagnostics, null, 2)}
          </pre>
        </div>
      ) : null}
    </details>
  );
}
