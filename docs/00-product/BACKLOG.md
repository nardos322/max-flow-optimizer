# Backlog del proyecto

## Próximo bloque

**P2b pendiente de especificación.** El alcance previsto es usar las preferencias de turno para desempatar asignaciones con el mismo costo de equidad. Es el último bloque previsto para cerrar P2. El próximo paso es documentar el comportamiento esperado, el impacto en los contratos y los criterios de aceptación antes de implementar.

### Preguntas para la especificación de P2b

1. **¿Qué puede preferir cada médico?** Definir si elige una fecha o un período y cómo se expresa esa elección. La disponibilidad sigue siendo obligatoria para asignarle una guardia.
2. **¿Cuándo interviene la preferencia?** Documentar un desempate con dos fechas de períodos distintos y dos médicos disponibles para ambas. Si cada médico cubre una guardia, intercambiar las fechas mantiene la cobertura y el costo de equidad.
3. **¿Cómo se verifica el resultado?** En ese ejemplo, dar a cada médico una fecha preferida distinta. Si se adopta la preferencia por fecha, el resultado esperado cubre ambas guardias, conserva una por médico y satisface las dos preferencias. Si se elige otra unidad, adaptar el ejemplo antes de implementar.

## Politica de uso
- Todo item nuevo entra aqui primero.
- Antes de iniciar su implementacion, enlazar la especificacion segun las [convenciones de trabajo](../40-quality/WorkflowConventions.md#5-reglas-de-documentacion).
- Nada entra en implementacion v1 si no es bloqueo directo del DoD.
- Prioridad: `P0` (MVP), `P1` (v1.1), `P2` (v2+).

## P0 - MVP entregado
1. Definir workspace monorepo y scripts base (`dev`, `test`, `build`).
2. Implementar contrato `POST /v1/solve` y `GET /health`.
3. Implementar parser/validador de instancia.
4. Implementar motor C++ de flujo maximo.
5. Extraer asignaciones desde residual.
6. Integrar API con engine CLI.
7. Armar UI minima con secciones `Periodos`, `Medicos` y `Planificador`, resultado y metricas.
8. Crear fixtures base factible/infactible.
9. Tests unitarios motor + integracion API.
10. README de demo end-to-end.

## P1 - v1.1 integrada
[Especificación de P1](P1Spec.md)

1. Persistir corridas en SQLite.
2. Endpoint `GET /v1/runs` para historial.
3. Diagnosticos de infactibilidad mas completos.
4. Comparativa de performance por dataset.
5. Docker compose para demo one-command.
6. Exportacion CSV enriquecida.

## P2a y mejoras entregadas

- **P2a entregada.** Optimización por equidad con min-cost max-flow. [Especificación](P2Spec.md) · [Verificación con Docker Compose](ReleaseChecklist.md#6-smoke-docker-compose)
- **Planificador.** Cobertura y equidad, filtro por período, diagnóstico con acceso a disponibilidad, calendario de feriados y navegación móvil. Las respuestas tardías de una resolución se descartan al cambiar el borrador o el modo. [Especificación y verificaciones de UX](PlannerUXSpec.md)
- **Demo anual.** El ejemplo de feriados argentinos permite comparar ambos modos sobre 47 guardias en 15 períodos. [Guion de la demo](DemoScript.md#guardias-de-feriados-de-un-ano)

## Ideas para después de P2

- Pesos y penalizaciones configurables.
- Resolución por lotes desde la aplicación y ampliaciones del [pipeline de analítica offline existente](../60-analytics/README.md).
- Dashboard histórico y tendencias.
- Autenticación, roles y soporte para varios hospitales.

## Criterio de entrada a sprint
Cada item debe incluir:
- objetivo claro,
- criterio de aceptacion medible,
- impacto en contratos,
- estrategia de test.
