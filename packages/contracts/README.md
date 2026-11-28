# packages/contracts

Contratos HTTP publicos (`v1`) consumidos por frontend, API y tests.

## Contenido
- [Schemas Zod](src/v1/schemas.ts) como fuente primaria del contrato estructural y de los tipos TypeScript.
- [OpenAPI v1](v1/openapi.yaml) y [JSON Schema](v1/schemas) como descripcion formal del contrato HTTP.
- Requests y responses de resolucion, incluida la optimizacion opcional `fairness`, y contratos de healthcheck, historial y errores.
- [Fixtures](../test-data/README.md) con ejemplos de entrada y salida.

## Estructura de los schemas TypeScript
```text
packages/contracts/src/v1/
├── schemas.ts
└── index.ts
```

Los tipos consumibles por TypeScript se exportan desde:
- `@maxflow/contracts`
- `@maxflow/contracts/v1`

Las reglas semanticas/cross-field viven en `packages/domain`, no en este paquete.
