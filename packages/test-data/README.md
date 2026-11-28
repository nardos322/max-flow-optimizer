# packages/test-data

Fixtures canonicos y expected files usados por unit, integration, smoke y benchmark.

## Estructura canonica
```text
packages/test-data/
├── fixtures.manifest.json
├── input/
│   ├── tiny-feasible.json
│   ├── tiny-infeasible-availability.json
│   ├── tiny-infeasible-capacity.json
│   ├── tiny-infeasible-per-period.json
│   ├── invalid-duplicate-id.json
│   ├── invalid-duplicate-day-date.json
│   ├── invalid-day-without-period.json
│   ├── invalid-day-in-multiple-periods.json
│   ├── valid-non-contiguous-period.json
│   ├── valid-medic-without-availability.json
│   ├── valid-same-instance-different-order.json
│   ├── fairness-balanced-choice.json
│   ├── medium-random-50x50.json
│   ├── large-random-200x200.json
│   └── argentina-holiday-guards-2026.json
└── expected/
    ├── *.response.json
    └── *.error.json
```

Para probar Equidad desde la web, importar [input/fairness-balanced-choice.json](input/fairness-balanced-choice.json). [expected/fairness-balanced-choice.response.json](expected/fairness-balanced-choice.response.json) es la salida esperada. Ambos archivos estan registrados en [fixtures.manifest.json](fixtures.manifest.json).

Para demostrar la planificacion anual de feriados, usar [input/argentina-holiday-guards-2026.json](input/argentina-holiday-guards-2026.json). Contiene 47 guardias en 15 bloques y 14 medicos ficticios. Esta registrado como benchmark y se valida por invariantes. Ver [guion de demo anual](../../docs/00-product/DemoScript.md#guardias-de-feriados-de-un-ano).

## Convenciones
- Inputs en `kebab-case`.
- Casos `HTTP 200` usan sufijo `.response.json`.
- Casos `HTTP 400` usan sufijo `.error.json`.
- `instanceId` debe ser estable por fixture.
- Las fechas deben ser absolutas en formato `YYYY-MM-DD`.
- Los casos canonicos usan snapshots exactos; solo se excluyen de igualdad literal `requestId` y `timestamp` en errores.

## Uso en tests
- `exact-response`: comparar cuerpo `HTTP 200` exacto.
- `exact-error`: comparar cuerpo `HTTP 400` exacto, salvo `requestId` y `timestamp` por shape.
- `invariants-only`: validar invariantes funcionales y limites de tiempo.
- `fixtures.manifest.json` es la fuente de verdad para descubrir fixtures y modo de asercion.
