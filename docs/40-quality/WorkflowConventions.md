# Convenciones de Trabajo

## 1. Objetivo
Reducir friccion de colaboracion y mantener cambios pequeños, verificables y trazables.

## 2. Estrategia de ramas
- `main`: siempre estable.
- feature branches: `feat/<scope>-<short-name>`
- fix branches: `fix/<scope>-<short-name>`
- docs branches: `docs/<short-name>`

## 3. Convencion de commits
Formato recomendado:
- `feat(api): add /v1/solve validation`
- `feat(engine): implement bfs augmenting path`
- `test(engine): add infeasible per-period case`
- `docs(model): clarify correctness proof`

## 4. Politica de PR
- PR pequeño (ideal <= 400 lineas netas).
- Debe incluir:
  - objetivo del cambio,
  - impacto en contrato,
  - evidencia de test.
- No merge con CI en rojo.

## 5. Reglas de documentacion
- Antes de implementar cualquier cambio, crear o actualizar la especificacion correspondiente en `docs/`.
- La especificacion debe incluir objetivo, alcance, comportamiento esperado, impacto en contratos y criterios de aceptacion verificables. Para un bug, describir el comportamiento actual y el esperado.
- Si cambia el alcance o se toma una decision que cambia lo especificado, actualizar la especificacion antes de continuar la implementacion.
- Registrar ideas nuevas en [BACKLOG.md](../00-product/BACKLOG.md) y enlazar la especificacion antes de iniciar el trabajo.
- Enlazar la especificacion en el PR y mantener alineados los contratos, ejemplos y guias afectados.

## 6. Definicion de listo para review
- Compila localmente.
- Tests relevantes en verde.
- Cambios explicados en PR.
- No deuda critica sin ticket asociado.
