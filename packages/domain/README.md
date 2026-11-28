# packages/domain

Reglas de dominio y validaciones de negocio reutilizables.

## Contenido
- `validateSolveRequestDomain` valida consistencia de IDs, pertenencia de dias a periodos, referencias de disponibilidad y limites operativos.
- `findPrimaryDomainError` devuelve el primer error de dominio de forma determinista.
- `toApiErrorEnvelope` adapta errores al formato HTTP v1.
- `@maxflow/domain` exporta estas funciones y los tipos de validacion. [Estrategia de validacion](../../docs/30-api/ValidationStrategy.md).
