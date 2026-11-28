# Documentacion del proyecto

Este directorio contiene las especificaciones y guias del MVP, P1 y P2a. Cada cambio empieza con una especificacion en `docs/` segun las [convenciones de trabajo](40-quality/WorkflowConventions.md#5-reglas-de-documentacion).

## Estructura
```text
docs/
├── 00-product/
├── 10-model/
├── 20-architecture/
├── 30-api/
├── 40-quality/
├── 50-operations/
├── 60-analytics/
└── README.md
```

## Convencion de naming
- Carpetas top-level de `docs/`:
  - prefijo numerico para ordenar lectura (`00`, `10`, `20`, ...),
  - sufijo en `kebab-case` para el dominio (`product`, `model`, `architecture`, `api`, `quality`, `operations`).
- Archivos Markdown de contenido:
  - usar `PascalCase.md` cuando el documento describe una decision, contrato o proceso.
  - ejemplos: `FrontendSpec.md`, `EngineIntegrationContract.md`, `BenchmarkProtocol.md`.
- Excepciones permitidas:
  - `README.md` para indices de carpeta,
  - acronimos canonicos ampliamente reconocidos: `PRD.md`, `API.md`, `CI.md`.
- Regla practica:
  - no renombrar archivos solo por estilo si ya son claros y estables,
  - si se crea un nuevo documento, debe seguir esta convencion antes de agregarse al indice.

## Indice por carpeta
### `00-product`
- `00-product/PRD.md`: alcance, objetivos, criterios y riesgos.
- `00-product/Roadmap.md`: plan de ejecucion.
- `00-product/BACKLOG.md`: priorizacion por versiones.
- `00-product/ImplementationRoute.md`: ruta en tareas secuenciadas.
- `00-product/P1Spec.md` y `00-product/P1ImplementationRoute.md`: alcance y ruta de P1.
- `00-product/P2Spec.md` y `00-product/P2ImplementationRoute.md`: alcance y ruta de P2a.
- `00-product/ReleaseChecklist.md`: checklist de salida.
- `00-product/DemoScript.md`: guion de demo para portfolio.
- `00-product/FrontendSpec.md`: contrato visual y de componentes del frontend.
- [00-product/PlannerUXSpec.md](00-product/PlannerUXSpec.md): alcance y criterios de aceptación de las mejoras de UX del Planificador.

### `10-model`
- `10-model/Model.md`: formulacion, correctitud y complejidad.

### `20-architecture`
- `20-architecture/Monorepo.md`: estructura del repositorio.
- `20-architecture/StackDecision.md`: stack congelado v1.
- `20-architecture/ArchitecturePrinciples.md`: reglas para crecer con baja friccion.
- `20-architecture/EngineSpec.md`: especificacion CLI del motor C++.
- `20-architecture/EngineIntegrationContract.md`: contrato interno API <-> engine.
- `20-architecture/DependencyPolicy.md`: criterio de dependencias y anti-reinvencion.
- `20-architecture/DependencyList.md`: dependencias minimas recomendadas para v1.
- `20-architecture/WorkspaceScripts.md`: nombres de paquetes y scripts canonicos.

### `30-api`
- `30-api/API.md`: contrato HTTP.
- `30-api/ErrorCatalog.md`: catalogo de errores.
- `30-api/OpenAPI.md`: reglas de contrato formal.
- `30-api/ValidationStrategy.md`: estrategia de validacion compartida API/web.

### `40-quality`
- `40-quality/TestPlan.md`: estrategia de pruebas.
- `40-quality/CI.md`: quality gates de CI.
- `40-quality/NonFunctionalLimits.md`: limites operativos y SLO.
- `40-quality/BenchmarkProtocol.md`: procedimiento reproducible de benchmark.
- `40-quality/BenchmarkReport.md`: resultados locales y comparativa entre Factibilidad y Equidad.
- `40-quality/Observability.md`: logs y metricas.
- `40-quality/WorkflowConventions.md`: ramas, commits y PR.
- `40-quality/RiskPlaybook.md`: respuestas a riesgos tecnicos.
- `40-quality/TraceabilityMatrix.md`: trazabilidad tareas -> tests.

### `50-operations`
- `50-operations/RuntimeConfig.md`: variables de entorno y defaults.
- `50-operations/LocalRunbook.md`: arranque local paso a paso.

### `60-analytics`
- `60-analytics/AnalyticsSpec.md`: especificacion de batch simulation, datasets, metricas y ruta analytics.
- `60-analytics/AnalyticsPipelineContract.md`: contrato operativo del pipeline analytics, comandos, variables, outputs, metricas y criterios de optimizacion.
- `60-analytics/AnalyticsImplementationRoute.md`: ruta ejecutable para implementar analytics offline.
- `60-analytics/PipelineOptimizationPlan.md`: plan incremental para reducir tiempos de corridas masivas.
- `60-analytics/BigDataPipelinePlan.md`: plan de escalamiento para cientos de miles o millones de instancias.
- `60-analytics/EngineBreakdownFindings.md`: hallazgos de timings internos del engine para orientar optimizacion.

## Orden recomendado de lectura

Para retomar P2a, empezar por la [especificacion](00-product/P2Spec.md), la [ruta de implementacion](00-product/P2ImplementationRoute.md) y el [checklist de cierre](00-product/ReleaseChecklist.md#6-smoke-docker-compose).

1. `00-product/PRD.md`
2. `10-model/Model.md`
3. `30-api/API.md`
4. `20-architecture/EngineSpec.md`
5. `40-quality/TestPlan.md`
6. `00-product/Roadmap.md`
7. `20-architecture/Monorepo.md`
8. `20-architecture/StackDecision.md`
9. `20-architecture/ArchitecturePrinciples.md`
10. `20-architecture/DependencyPolicy.md`
11. `20-architecture/DependencyList.md`
12. `00-product/BACKLOG.md`
13. `00-product/ImplementationRoute.md`
14. `00-product/FrontendSpec.md`
15. `20-architecture/WorkspaceScripts.md`
16. `50-operations/RuntimeConfig.md`
17. `30-api/OpenAPI.md`
18. `30-api/ValidationStrategy.md`
19. `20-architecture/EngineIntegrationContract.md`
20. `40-quality/NonFunctionalLimits.md`
21. `40-quality/BenchmarkProtocol.md`
22. `40-quality/Observability.md`
23. `40-quality/WorkflowConventions.md`
24. `40-quality/TraceabilityMatrix.md`
25. `40-quality/RiskPlaybook.md`
26. `50-operations/LocalRunbook.md`
27. `00-product/ReleaseChecklist.md`
28. `00-product/DemoScript.md`
29. `60-analytics/AnalyticsSpec.md`
30. `60-analytics/AnalyticsPipelineContract.md`
31. `60-analytics/AnalyticsImplementationRoute.md`
32. `60-analytics/PipelineOptimizationPlan.md`
33. `60-analytics/EngineBreakdownFindings.md`
34. `60-analytics/BigDataPipelinePlan.md`
