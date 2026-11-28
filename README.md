# Max Flow Optimizer

Demo local para asignar dias de feriado a medicos usando modelos de flujo. El proyecto combina un motor C++ reutilizable, una API TypeScript y una UI React para cargar instancias, resolver factibilidad, optimizar por equidad, persistir corridas, consultar historial y exportar resultados.

**Demo anual de feriados argentinos.** Con las mismas disponibilidades, ambos modos cubren las 47 guardias. En Factibilidad, cada médico recibe entre 0 y 6 guardias. En Equidad, entre 3 y 4. Podés reproducir la comparación con el [fixture anual](packages/test-data/input/argentina-holiday-guards-2026.json) y el [guion de la demo](docs/00-product/DemoScript.md#guardias-de-feriados-de-un-ano).

P2a (optimizacion por equidad) ya esta integrada en `main` y verificada con Docker Compose. P2b (preferencias de turno) es el ultimo bloque previsto de P2 y esta pendiente de especificacion.

## Tech Stack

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

![Flujo de demo](docs/00-product/assets/demo-flow.png)

## Problema Que Resuelve

En muchos equipos operativos hay que cubrir una lista de turnos, dias criticos o tareas obligatorias con personas disponibles, respetando restricciones simples pero estrictas. En este MVP, el caso concreto es la asignacion de feriados a medicos:

- cada dia debe tener exactamente un medico asignado,
- un medico solo puede ser asignado si esta disponible ese dia,
- ningun medico puede superar el limite global `C` (`maxDaysPerMedic`),
- ningun medico puede tomar mas de un dia dentro del mismo periodo de feriados.

**Factibilidad** busca una asignacion que cubra todos los dias respetando las restricciones. **Equidad** usa las mismas restricciones y busca una distribucion mas pareja de la carga entre medicos.

## Propuesta De Valor

El sistema convierte un problema operativo facil de explicar, pero propenso a errores manuales, en una validacion reproducible:

- **Factibilidad automatica:** determina si todos los dias pueden cubrirse bajo las reglas definidas.
- **Optimizacion por equidad:** cuando se solicita, usa min-cost max-flow para reducir concentracion de carga sin relajar restricciones duras.
- **Asignacion trazable:** cuando existe solucion, devuelve `dayId -> medicId` y metricas del solver.
- **Historial local:** persiste corridas en SQLite y permite restaurar una corrida anterior como borrador.
- **Errores claros:** separa errores de contrato, errores de dominio y casos infactibles con diagnosticos enriquecidos.
- **Demo end-to-end:** incluye UI, API, motor, fixtures, smoke tests, benchmark y documentacion.
- **Base extensible:** el motor de flujo esta separado de la UI y la API, lo que permite reutilizarlo en problemas parecidos.

## Motor Reutilizable

El nucleo tecnico esta en `services/engine-cpp`: un motor C++ que construye redes de flujo y resuelve max-flow con Dinic o min-cost max-flow para equidad. Para este producto se usa para feriados medicos, pero el patron aplica a otros problemas de asignacion con restricciones de capacidad:

- cobertura de turnos por personal disponible,
- asignacion de guardias o tareas por equipo,
- distribucion de cupos limitados entre candidatos,
- matching entre recursos y demandas cuando cada demanda debe cubrirse una vez,
- validacion de factibilidad antes de aplicar criterios de optimizacion mas avanzados.

La API se comunica con el motor mediante JSON por `stdin/stdout`, asi que el solver no depende de Express, React ni del contrato visual de la app. Esa separacion permite evolucionar el frontend o exponer otro servicio sin reescribir el algoritmo.

## Alcance Actual

Disponible en `main` hasta P2a:

- UI web con secciones `Periodos`, `Medicos` y `Planificador`.
- Seccion `Historial` para consultar corridas persistidas.
- Carga manual de periodos, dias, medicos y disponibilidad.
- Botones `Caso factible` y `Caso infactible` e importacion de fixtures JSON.
- Endpoint `GET /health`.
- Endpoint `POST /v1/solve`.
- Endpoints `GET /v1/runs` y `GET /v1/runs/:runId`.
- Validaciones estructurales con schemas compartidos.
- Validaciones de dominio antes de invocar el motor.
- Motor C++ de max-flow con salida deterministica.
- Motor C++ de min-cost max-flow para `optimization.objective='fairness'`.
- Resultado factible con asignaciones y metricas.
- Resultado optimizado con `score`, `totalCost`, `spread`, cargas min/max y `loadByMedic`.
- Diagnostico enriquecido para casos infactibles.
- Persistencia local de corridas en SQLite.
- Restauracion de una corrida historica como borrador.
- Exportacion JSON y CSV enriquecido para resultado actual e historico. El CSV siempre incluye columnas P2 y las llena en corridas con metricas de optimizacion.
- Comparativa local de performance con `pnpm analytics:compare`, distinguiendo `none` y `fairness`.
- Demo reproducible con Docker Compose.
- Tests unitarios, integracion API, smoke, benchmark local y quality gates.

Fuera del alcance actual:

- autenticacion y multiusuario,
- integracion con sistemas hospitalarios reales,
- preferencias de turno (previstas para P2b) y pesos de optimizacion personalizados,
- optimizacion multiobjetivo completa,
- edicion avanzada tipo calendario,
- despliegue productivo completo.

## Arquitectura

```mermaid
flowchart LR
  UI["apps/web<br/>React + Vite"] -->|"HTTP: resolver / consultar historial"| API["apps/api<br/>Express + TypeScript"]
  API -->|"POST /v1/solve"| VALIDATE["Validar request<br/>1. schema<br/>2. dominio"]
  VALIDATE -->|"valido"| ENGINE["services/engine-cpp<br/>stdin/stdout JSON<br/>max-flow + min-cost"]
  VALIDATE -->|"entrada inválida · HTTP 400"| RESPONSE["Respuesta HTTP JSON"]
  ENGINE -->|"factible o infactible"| POSTPROCESS["Validar respuesta del engine<br/>y enriquecer diagnosticos"]
  POSTPROCESS -->|"persistencia habilitada"| SQLITE["SQLite<br/>historial local"]
  POSTPROCESS -->|"persistencia deshabilitada"| RESPONSE
  SQLITE --> RESPONSE
  RESPONSE -->|"HTTP"| UI
  API <-->|"GET /v1/runs y /v1/runs/:runId"| SQLITE
  UI -. "schemas y tipos compartidos" .-> CONTRACTS["packages/contracts<br/>Schemas Zod + tipos"]
  VALIDATE -. "schema de request" .-> CONTRACTS
  POSTPROCESS -. "schema de response" .-> CONTRACTS
  UI -. "validacion local del borrador" .-> DOMAIN["packages/domain<br/>Reglas semanticas"]
  VALIDATE -. "validacion semantica en servidor" .-> DOMAIN
  FIXTURES["packages/test-data<br/>Fixtures canonicos"] -. "importacion manual para demo" .-> UI
  FIXTURES -. "datos de prueba" .-> TESTS["Pruebas<br/>contracts, API y engine"]
```

Las flechas continuas muestran el flujo de ejecución. Las punteadas indican dependencias compartidas o uso de fixtures.

Una **entrada inválida** falla la validación de esquema o dominio y la API devuelve HTTP 400 antes de ejecutar el motor. Una **planificación infactible** pasa ambas validaciones, pero el motor determina que no puede cubrir todas las guardias con las restricciones dadas. La API devuelve HTTP 200 con el diagnóstico y guarda la corrida si la persistencia está habilitada.

## Estructura

- `apps/api`: API HTTP, validacion y adaptador al engine.
- `apps/web`: UI React del MVP.
- `packages/contracts`: contrato HTTP publico v1, tipos y schemas compartidos.
- `packages/domain`: reglas semanticas y limites operativos.
- `packages/test-data`: fixtures canonicos y expected files.
- `services/engine-cpp`: solver C++ y CLI del motor.
- `docs`: PRD, modelo formal, arquitectura, API, calidad y runbooks.

## Quickstart

Prerequisitos:

- Node.js `20.12.2`
- pnpm `9.12.2`
- CMake `3.28.3` o superior
- Ninja `1.11.1` o superior
- compilador C++20

### Configuracion inicial

Ejecutar una vez despues de clonar el repositorio. Los comandos instalan las dependencias y crean los archivos locales de entorno:

```bash
pnpm install
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
```

### Primer arranque

Compila el motor C++ y levanta la API y la web:

```bash
pnpm run dev:full
```

URLs locales:

- Web: `http://127.0.0.1:4173`
- API: `http://127.0.0.1:3000`

En los siguientes arranques, si el motor ya esta compilado, basta con:

```bash
pnpm dev
```

Si cambias el motor o necesitas recompilarlo, vuelve a usar `pnpm run dev:full`.

Demo con Docker Compose:

```bash
docker compose up --build
```

URLs:

- Web: `http://127.0.0.1:4173`
- API: `http://127.0.0.1:3000`

La base SQLite del historial queda persistida en el volumen `maxflow-runs`.

## Comandos Utiles

```bash
pnpm dev
pnpm run dev:full
pnpm lint
pnpm test
pnpm build
pnpm smoke:api
pnpm benchmark:api
pnpm analytics:compare
pnpm typecheck
```

## Flujo De Demo

1. Pulsar `Importar JSON` y cargar [argentina-holiday-guards-2026.json](packages/test-data/input/argentina-holiday-guards-2026.json). Incluye 47 guardias en 15 bloques, con Carnaval, Semana Santa y puentes turisticos.
2. En **Periodos**, abrir Carnaval en el calendario cronológico para ver sus cuatro fechas. En **Médicos**, abrir una persona para consultar su disponibilidad precargada.
3. En **Planificador**, resolver en **Factibilidad** y luego en **Equidad**. Ambos modos cubren 47 de 47 guardias. Factibilidad asigna entre 0 y 6 por médico, y Equidad muestra un reparto de 3 a 4 en el gráfico.
4. Filtrar las asignaciones por Carnaval para ver cuatro filas. **Exportar CSV** conserva las 47 asignaciones. En **Historial**, **Usar como borrador** recupera la entrada para editarla y volver a resolver.
5. Cargar **Caso infactible** y resolver. El diagnóstico señala la fecha sin cubrir y **Revisar disponibilidad** abre el periodo afectado en **Médicos**.

El [guion completo](docs/00-product/DemoScript.md#guardias-de-feriados-de-un-ano) explica el caso anual. Para comparar los dos modos con cuatro fechas, usar [fairness-balanced-choice.json](packages/test-data/input/fairness-balanced-choice.json).

## Calidad

- Pipeline CI: `lint -> test -> build`.
- Smoke local: `tiny-feasible`, `tiny-infeasible-availability` y `medium-random-50x50`.
- Benchmark local documentado en [BenchmarkReport.md](docs/40-quality/BenchmarkReport.md).
- Objetivo v1/P1: p95 <= 1s para factibilidad en instancias de hasta 200 dias y 200 medicos en ambiente local.
- P2a mide por separado el costo de `fairness`. En la corrida local documentada, el motor resolvio `large-random-200x200` con fairness en `678 ms`.
- Salida deterministica: mismo input produce el mismo output.

## Estado Y Roadmap

- **P1 integrada.** Incluye historial en SQLite, restauracion de borradores, diagnosticos enriquecidos y Docker Compose.
- **P2a integrada y verificada.** Incluye optimizacion por equidad y comparativa local entre `none` y `fairness`. La [prueba con Docker Compose](docs/00-product/ReleaseChecklist.md#6-smoke-docker-compose) verifico en navegador la exportacion CSV y la persistencia del historial tras recrear los contenedores.
- **P2b por especificar.** El cierre previsto de P2 agrega preferencias de turno para elegir entre asignaciones con el mismo costo de equidad. La especificacion se define antes de implementar.
- **Fases posteriores.** Los pesos personalizados, la resolucion por lotes desde la app, el dashboard historico, la autenticacion, los roles y el soporte multi-hospital quedan para mas adelante. Ver [backlog](docs/00-product/BACKLOG.md).

## Documentacion Clave

1. [docs/README.md](docs/README.md)
2. [PRD.md](docs/00-product/PRD.md)
3. [Model.md](docs/10-model/Model.md)
4. [API.md](docs/30-api/API.md)
5. [LocalRunbook.md](docs/50-operations/LocalRunbook.md)
6. [Especificación y verificación de UX](docs/00-product/PlannerUXSpec.md)
