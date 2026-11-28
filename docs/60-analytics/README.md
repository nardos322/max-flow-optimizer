# Analytics / Big Data

Especificacion de la capa analitica del proyecto.

El pipeline offline ya permite generar instancias sinteticas, resolverlas en batch y analizar factibilidad y rendimiento. La [guia operativa](../../analytics/README.md) describe como ejecutarlo y como comparar Factibilidad y Equidad.

## Documentos

- [AnalyticsSpec.md](AnalyticsSpec.md): objetivo, alcance, arquitectura, datasets, metricas y ruta de implementacion.
- [AnalyticsPipelineContract.md](AnalyticsPipelineContract.md): contrato operativo del pipeline, comandos, variables, outputs, metricas y criterios de optimizacion.
- [AnalyticsImplementationRoute.md](AnalyticsImplementationRoute.md): tareas ejecutables para implementar la primera entrega analytics.
- [BigDataPipelinePlan.md](BigDataPipelinePlan.md): plan posterior para escalar analytics a cientos de miles o millones de instancias.
- [PipelineOptimizationPlan.md](PipelineOptimizationPlan.md): plan incremental para bajar tiempos de corridas masivas y medir configuraciones por maquina.
- [EngineBreakdownFindings.md](EngineBreakdownFindings.md): hallazgos de timings internos del engine y proximo foco de optimizacion.

## Principio De Diseno

La capa analytics debe crecer separada del flujo principal `web -> api -> engine`. El MVP interactivo sigue estable; los pipelines batch viven como herramientas offline hasta que exista una razon clara para convertirlos en funcionalidad de producto.

## Orden Recomendado

1. Leer `AnalyticsSpec.md` para entender objetivo y alcance.
2. Leer `AnalyticsPipelineContract.md` antes de tocar comandos, outputs o performance.
3. Usar `PipelineOptimizationPlan.md` para priorizar mejoras medibles.
4. Usar `EngineBreakdownFindings.md` cuando el cuello este dentro del engine.
5. Usar `BigDataPipelinePlan.md` solo si el volumen exige escalar mas alla de la maquina local.
