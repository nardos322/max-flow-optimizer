# Documentación del proyecto

P2a está integrada y la optimización por equidad se verificó con Docker Compose. El siguiente bloque previsto es P2b, preferencias de turno, pendiente de especificación. [Evidencia de cierre de P2a](00-product/ReleaseChecklist.md#6-smoke-docker-compose) · [Trabajo pendiente](00-product/BACKLOG.md)

## Por dónde empezar

| Quiero… | Primera lectura | Para profundizar |
|---|---|---|
| Mostrar la demo anual | [Guion de guardias de feriados](00-product/DemoScript.md#guardias-de-feriados-de-un-ano) | [Arranque local](50-operations/LocalRunbook.md) |
| Entender la asignación | [Modelo matemático](10-model/Model.md) | [Optimización por equidad](00-product/P2Spec.md) |
| Ejecutar la app o investigar un error | [Guía de ejecución](50-operations/LocalRunbook.md) | [Contrato HTTP](30-api/API.md) · [Catálogo de errores](30-api/ErrorCatalog.md) |
| Evaluar calidad y rendimiento | [Checklist de cierre](00-product/ReleaseChecklist.md) | [Protocolo de benchmark](40-quality/BenchmarkProtocol.md) · [Resultados](40-quality/BenchmarkReport.md) |
| Retomar el desarrollo | [Backlog](00-product/BACKLOG.md) | [Convenciones de trabajo](40-quality/WorkflowConventions.md) |

## Consultar por tema

- [Producto](00-product/README.md) — alcance, experiencia de uso y criterios de entrega.
- [Modelo](10-model/README.md) — restricciones, algoritmos y equidad.
- [Arquitectura](20-architecture/README.md) — componentes y comunicación con el motor.
- [API](30-api/README.md) — endpoints, validación y errores.
- [Calidad](40-quality/README.md) — pruebas, rendimiento y evidencia.
- [Operaciones](50-operations/README.md) — arranque y configuración.
- [Analítica](60-analytics/README.md) — ejecución por lotes y resultados.

[Archivo de planes completados](archive/README.md)

## Convenciones de nombres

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
