# Max Flow Optimizer

Planificador de guardias médicas para feriados. A partir de las fechas, la disponibilidad y el límite de guardias por médico, calcula si se puede cubrir cada día y cuánto puede mejorar el reparto entre profesionales.

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=111111)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-5FA04E?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)
![C++](https://img.shields.io/badge/C%2B%2B-00599C?logo=cplusplus&logoColor=white)
![CMake](https://img.shields.io/badge/CMake-064F8C?logo=cmake&logoColor=white)
![pnpm](https://img.shields.io/badge/pnpm-F69220?logo=pnpm&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-6E9F18?logo=vitest&logoColor=white)

**Demo anual de feriados argentinos.** Con las mismas disponibilidades, ambos modos cubren las 47 guardias. En Factibilidad, cada médico recibe entre 0 y 6 guardias. En Equidad, entre 3 y 4. Podés reproducir la comparación con el [fixture anual](packages/test-data/input/argentina-holiday-guards-2026.json) y el [guion de la demo](docs/00-product/DemoScript.md#guardias-de-feriados-de-un-ano).

## Probar la demo con Docker

Desde la raíz del repositorio, ejecutá:

```bash
docker compose up --build
```

Abrí el [planificador](http://127.0.0.1:4173). Podés consultar el [estado de la API](http://127.0.0.1:3000/health) en el puerto 3000. Compose conserva el historial de SQLite en el volumen `maxflow-runs`.

## Recorrido por el planificador

1. Pulsar `Importar JSON` y cargar [argentina-holiday-guards-2026.json](packages/test-data/input/argentina-holiday-guards-2026.json). Incluye 47 guardias en 15 bloques, con Carnaval, Semana Santa y puentes turísticos.
2. En **Periodos**, abrir Carnaval en el calendario cronológico para ver sus cuatro fechas. En **Médicos**, abrir una persona para consultar su disponibilidad precargada.
3. En **Planificador**, resolver en **Factibilidad** y luego en **Equidad**. Ambos modos cubren 47 de 47 guardias. Factibilidad asigna entre 0 y 6 por médico, y Equidad muestra un reparto de 3 a 4 en el gráfico.
4. Filtrar las asignaciones por Carnaval para ver cuatro filas. **Exportar CSV** conserva las 47 asignaciones. En **Historial**, **Usar como borrador** recupera la entrada para editarla y volver a resolver.
5. Cargar **Caso infactible** y resolver. El diagnóstico señala la fecha sin cubrir y **Revisar disponibilidad** abre el periodo afectado en **Médicos**.

El [guion completo](docs/00-product/DemoScript.md#guardias-de-feriados-de-un-ano) explica el caso anual. Para comparar los dos modos con cuatro fechas, usar [fairness-balanced-choice.json](packages/test-data/input/fairness-balanced-choice.json).

## Cómo se asignan las guardias

Cada día requiere un médico disponible. Cada médico puede cubrir como máximo una fecha por período de feriados y hasta `maxDaysPerMedic` guardias en toda la planificación.

**Factibilidad** representa las disponibilidades y los límites como una red de flujo. El motor C++ aplica el algoritmo de Dinic para encontrar cuántas guardias puede cubrir. **Equidad** usa flujo máximo de costo mínimo para penalizar la acumulación de guardias en un mismo médico y repartir la carga respetando las mismas restricciones. [Modelo matemático](docs/10-model/Model.md)

## Arquitectura

```mermaid
flowchart LR
  UI["apps/web<br/>React + Vite"] -->|"HTTP: resolver / consultar historial"| API["apps/api<br/>Express + TypeScript"]
  API -->|"POST /v1/solve"| VALIDATE["Validar request<br/>1. schema<br/>2. dominio"]
  VALIDATE -->|"válido"| ENGINE["services/engine-cpp<br/>stdin/stdout JSON<br/>max-flow + min-cost"]
  VALIDATE -->|"entrada inválida · HTTP 400"| RESPONSE["Respuesta HTTP JSON"]
  ENGINE -->|"factible o infactible"| POSTPROCESS["Validar respuesta del engine<br/>y enriquecer diagnósticos"]
  POSTPROCESS -->|"persistencia habilitada"| SQLITE["SQLite<br/>historial local"]
  POSTPROCESS -->|"persistencia deshabilitada"| RESPONSE
  SQLITE --> RESPONSE
  RESPONSE -->|"HTTP"| UI
  API <-->|"GET /v1/runs y /v1/runs/:runId"| SQLITE
  UI -. "schemas y tipos compartidos" .-> CONTRACTS["packages/contracts<br/>Schemas Zod + tipos"]
  VALIDATE -. "schema de request" .-> CONTRACTS
  POSTPROCESS -. "schema de response" .-> CONTRACTS
  UI -. "validación local del borrador" .-> DOMAIN["packages/domain<br/>Reglas semánticas"]
  VALIDATE -. "validación semántica en servidor" .-> DOMAIN
  FIXTURES["packages/test-data<br/>Fixtures canónicos"] -. "importación manual para demo" .-> UI
  FIXTURES -. "datos de prueba" .-> TESTS["Pruebas<br/>contracts, API y engine"]
```

Las flechas continuas muestran el flujo de ejecución. Las punteadas indican dependencias compartidas o uso de fixtures.

Una **entrada inválida** falla la validación de esquema o dominio y la API devuelve HTTP 400 antes de ejecutar el motor. Una **planificación infactible** pasa ambas validaciónes, pero el motor determina que no puede cubrir todas las guardias con las restricciones dadas. La API devuelve HTTP 200 con el diagnóstico y guarda la corrida si la persistencia está habilitada.

### Directorios principales

- `apps/api`: API HTTP, validación y adaptador al engine.
- `apps/web`: UI React del MVP.
- `packages/contracts`: contrato HTTP público v1, tipos y schemas compartidos.
- `packages/domain`: reglas semánticas y límites operativos.
- `packages/test-data`: fixtures canónicos y resultados esperados.
- `services/engine-cpp`: solver C++ y CLI del motor.
- `docs`: PRD, modelo formal, arquitectura, API, calidad y runbooks.

## Desarrollo local

Para ejecutar el proyecto directamente en tu máquina, instalá Node.js 20.12.2, pnpm 9.12.2, CMake 3.28.3 o superior, Ninja 1.11.1 o superior y un compilador C++20.

La primera vez, instalá las dependencias, copiá la configuración y arrancá el proyecto desde la raíz:

```bash
pnpm install
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
pnpm run dev:full
```

El último comando compila el motor y levanta la API y la web en los mismos puertos que la demo. Para los siguientes arranques usá `pnpm dev`. Si modificás el motor, volvé a ejecutar `pnpm run dev:full`. [Guía de ejecución local](docs/50-operations/LocalRunbook.md)

## Pruebas y rendimiento

La CI ejecuta lint, pruebas y compilación. Desde la raíz podés correr `pnpm lint`, `pnpm typecheck`, `pnpm test` y `pnpm build`. Para probar la integración con la API usá `pnpm smoke:api`.

El objetivo de factibilidad es un p95 de hasta un segundo para instancias locales de hasta 200 días y 200 médicos. Equidad se mide por separado. En la medición publicada, el motor tardó 678 ms en resolver el caso de 200 × 200 con Equidad. Los comandos de medición son `pnpm benchmark:api` y `pnpm analytics:compare`. [Informe de rendimiento](docs/40-quality/BenchmarkReport.md)

## Estado y próximos pasos

- **P1 y P2a están integradas en main.** Incluyen historial, restauración de borradores, diagnósticos y optimización por equidad. La prueba con Docker Compose verificó la exportación CSV y la conservación del historial al recrear los contenedores. [Verificación de la demo](docs/00-product/ReleaseChecklist.md#6-smoke-docker-compose)
- **P2b está pendiente de especificación.** El alcance previsto incorpora preferencias de turno para desempatar asignaciones con el mismo costo de equidad. Autenticación, roles y soporte para varios hospitales quedan para etapas posteriores. [Backlog](docs/00-product/BACKLOG.md)

## Documentación

- [Índice de documentación](docs/README.md)
- [Requisitos del producto](docs/00-product/PRD.md)
- [Contrato de la API](docs/30-api/API.md)
- [Especificación y verificación de la experiencia de uso](docs/00-product/PlannerUXSpec.md)
