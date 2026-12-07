import type { OptimizationObjectiveV1, SolveResponseV1 } from '@maxflow/contracts/v1';

export function MetricsPanel({ result, objective }: { result: SolveResponseV1; objective: OptimizationObjectiveV1 }) {
  const optimization = result.optimization;
  const items = [
    ...(result.createdAt ? [{ label: 'Fecha de ejecución', value: new Date(result.createdAt).toLocaleString('es-AR') }] : []),
    { label: 'Objetivo', value: objective === 'fairness' ? 'Equilibrar la carga' : 'Cubrir guardias' },
    { label: 'Tiempo de cálculo', value: result.stats.runtimeMs + ' ms' },
    { label: 'Nodos del grafo', value: result.stats.nodes },
    { label: 'Aristas del grafo', value: result.stats.edges },
    ...(optimization ? [
      { label: 'Diferencia entre médicos', value: `${optimization.spread} ${optimization.spread === 1 ? 'guardia' : 'guardias'}` },
      { label: 'Puntuación', value: optimization.score },
      { label: 'Costo total', value: optimization.totalCost }
    ] : []),
    ...(result.runId ? [{ label: 'ID de ejecución', value: result.runId }] : [])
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
        <details className="mt-4 text-sm">
          <summary className="cursor-pointer font-medium text-slate-900">Ver diagnóstico completo</summary>
          <pre
            tabIndex={0}
            aria-label="Diagnóstico completo"
            className="mt-2 max-h-72 overflow-auto rounded-lg bg-slate-50 p-3 text-xs text-slate-700"
          >
            {JSON.stringify(result.diagnostics, null, 2)}
          </pre>
        </details>
      ) : null}
    </details>
  );
}
