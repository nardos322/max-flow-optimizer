# Demo Script P2 (7-9 minutos)

## 1. Objetivo del demo
Mostrar de punta a punta que el sistema:
- valida una instancia,
- resuelve factibilidad con flujo maximo,
- optimiza por equidad con min-cost max-flow cuando se solicita,
- devuelve asignacion valida cuando existe,
- persiste corridas localmente,
- permite consultar historial y restaurar una corrida,
- explica casos infactibles con diagnosticos enriquecidos.

## 2. Preparacion previa
- Tener el proyecto corriendo (`web` + `api` + `engine`).
- Confirmar que `RUNS_PERSISTENCE_ENABLED=true`.
- Preparar [argentina-holiday-guards-2026.json](../../packages/test-data/input/argentina-holiday-guards-2026.json) para la demo principal y `tiny-infeasible-availability.json` para mostrar diagnosticos.
- Para una demo corta con cuatro fechas, usar [fairness-balanced-choice.json](../../packages/test-data/input/fairness-balanced-choice.json).
- Opcional para demo one-command: correr con `docker compose up --build`.

### Guardias de feriados de un ano

- Usar los feriados nacionales de Argentina de 2026 y los dias no laborables con fines turisticos. Incluir los sabados y domingos contiguos a esos dias como parte del mismo bloque de guardias. El alcance de la demo es nacional y cubre 47 fechas en 15 periodos.
- Usar 14 medicos ficticios y cuatro disponibles por dia. Cada dia requiere una guardia. Cada medico puede cubrir hasta una guardia por bloque y seis en todo el ano.
- El JSON trae las disponibilidades precargadas para mostrar la asignacion anual. En una futura version, cada medico podria cargar sus propias fechas y la coordinacion podria resolver con las disponibilidades reunidas.

Las fechas se basan en el [calendario nacional 2026](https://www.argentina.gob.ar/node/488437), el [calendario del Tribunal Fiscal](https://www.argentina.gob.ar/tribunalfiscal/calendario) y la [resolucion de dias no laborables con fines turisticos](https://www.argentina.gob.ar/normativa/nacional/resoluci%C3%83%C2%B3n-164-2025-421799).

## 3. Guion recomendado
### Paso 1 - Contexto rapido (30s)
- Explicar el problema: asignar 1 medico por dia con restricciones de disponibilidad, limite `C` y maximo 1 dia por periodo.
- Mencionar que se modela como red de flujo.
- Mostrar que la UI esta separada en `Periodos`, `Medicos`, `Planificador` e `Historial`.

### Paso 2 - Carga del calendario anual (90s)
- Pulsar `Importar JSON` y cargar `argentina-holiday-guards-2026.json`.
- En `Periodos`, mostrar la lista cronológica y abrir Carnaval (14 al 17 de febrero) o Independencia con puente (9 al 12 de julio).
- En `Médicos`, abrir una persona del plantel para mostrar su disponibilidad en un bloque.
- En `Planificador`, abrir `Datos del borrador` para mostrar 47 fechas, 15 periodos, 14 medicos y 188 pares medico-fecha disponibles. Cerrar el panel antes de resolver.

### Paso 3 - Resolver caso factible base (60s)
- Resolver en modo `Factibilidad` desde `Planificador`.
- Mostrar:
  - el resumen **47 de 47 guardias cubiertas**,
  - la tabla con fecha, periodo y médico,
  - el identificador de la corrida y las métricas del motor en `Detalles técnicos`.
- Validar visualmente 1 restriccion (ej: nadie supera `C`).
- Mostrar export JSON/CSV con columnas base.

### Paso 4 - Equidad P2 (90s)
- Con el mismo calendario, cambiar el modo a `Equidad` y resolver de nuevo.
- Comparar el reparto de referencia. Factibilidad asigna entre 0 y 6 guardias por medico. Equidad asigna entre 3 y 4, con la misma cobertura de `47/47`.
- Mostrar las barras con el reparto por médico y consultar `spread=1` en `Detalles técnicos`.
- Filtrar la tabla por Carnaval y comprobar que se ven cuatro filas. La exportación CSV incluye las 47 asignaciones.
- Explicar la diferencia:
  - factibilidad solo busca una asignacion valida,
  - equidad busca una asignacion valida con carga mas pareja,
  - ninguna optimizacion puede violar disponibilidad, limite `C` ni maximo 1 dia por periodo.
- Mostrar los valores de las columnas P2 en el CSV de Equidad y las celdas vacias en el CSV de Factibilidad.

### Paso 5 - Historial y restauracion (90s)
- Ir a `Historial`.
- Mostrar la corrida persistida con `createdAt`, `instanceId`, estado, flujo y runtime.
- Abrir el detalle.
- Mostrar que el detalle conserva `input` y `response` completos.
- Si la corrida fue optimizada, mostrar `objective` y `spread`.
- Exportar CSV historico.
- Usar `Usar como borrador` y volver al `Planificador`.
- Explicar que el resultado anterior queda invalidado porque el draft restaurado es la fuente actual.

### Paso 6 - Caso infactible (90s)
- Cargar `tiny-infeasible-availability.json` usando `Caso infactible` o importando JSON.
- Recorrer rapido `Periodos` y `Médicos` para mostrar que la entrada cambio.
- Ejecutar solucion desde `Planificador`.
- Mostrar la cobertura parcial, la fecha que falta cubrir y el mensaje **Sin médicos disponibles**.
- Abrir `Detalles técnicos` para mostrar el diagnóstico completo y el ID de corrida.
- Pulsar `Revisar disponibilidad` y abrir un médico. El periodo afectado queda seleccionado. Marcar la fecha, volver a `Planificador` y resolver de nuevo. En `Historial`, mostrar que se conservaron ambos intentos.

### Paso 7 - Cierre tecnico (60s)
- Mostrar estructura monorepo y separacion de responsabilidades:
  - `services/engine-cpp`
  - `apps/api`
  - `apps/web`
  - `packages/contracts`
- Mencionar SQLite local para historial y volumen persistente en Docker Compose.
- Mencionar pruebas, smoke local y quality gates de CI.
- Mencionar `pnpm analytics:compare` como reporte reproducible de performance, con filas separadas para `none` y `fairness`.

## 4. Mensajes clave para portfolio
- "El modelo matematico esta formalizado y probado."
- "El motor C++ es reusable e independiente de la API."
- "P2 separa factibilidad de optimizacion: primero cumple restricciones duras, despues mejora equidad."
- "El historial hace que la demo sea reproducible y auditable localmente."
- "Los diagnosticos explican por que una instancia no se puede cubrir."
- "La demo es reproducible con casos factible/infactible y Docker Compose."

El [recorrido por el planificador](../../README.md#recorrido-por-el-planificador) indica qué abrir en cada pantalla para reproducir la demo anual.
