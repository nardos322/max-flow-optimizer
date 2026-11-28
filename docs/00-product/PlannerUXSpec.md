# Especificación de UX del Planificador

## Objetivo y alcance

Facilitar que la persona que coordina las guardias entienda la cobertura, el reparto y las fechas que requieren atención. El caso de referencia es el [calendario anual de feriados](../../packages/test-data/input/argentina-holiday-guards-2026.json), con 47 guardias, 15 periodos y 14 médicos.

La mejora se divide en tres entregas de frontend. Usa los datos que la API ya devuelve y mantiene los contratos HTTP, las reglas del motor, la persistencia y el formato de los archivos exportados. Las preferencias de turno de P2b y la carga de disponibilidad por cada médico quedan fuera de este alcance.

## Entrega 1. Priorizar el resultado

Hoy el reparto de Equidad aparece debajo de la tabla de asignaciones en móvil. El resultado debe quedar visible inmediatamente después de los controles de resolución, antes del listado de fechas.

- Mostrar la cobertura como **«47 de 47 guardias cubiertas»**. En Equidad, mostrar también **«3–4 guardias por médico»** y un gráfico de barras con los nombres y las cantidades. Incluir a los médicos con cero guardias y mostrar el valor numérico junto a cada barra.
- En Factibilidad, mostrar la cobertura y las asignaciones. El gráfico de Equidad se muestra si la respuesta trae `optimization`.
- Debajo del resumen, mostrar las asignaciones con las columnas **Fecha**, **Periodo** y **Médico**, ordenadas por fecha. Ofrecer un filtro por periodo que inicia en **Todos los periodos** y se restablece al obtener un nuevo resultado.
- El filtro afecta solo la tabla. El resumen, el historial y las exportaciones representan la corrida completa. Los controles de exportación quedan accesibles sin recorrer todas las filas.
- Agrupar las métricas del grafo, el tiempo del motor y los identificadores técnicos en **Detalles técnicos**. Diferenciar los estados de borrador, resolviendo, factible, infactible y error de resolución.

### Criterios de aceptación

- Con el fixture anual, Factibilidad y Equidad muestran **47 de 47 guardias cubiertas**. Equidad muestra **3–4 guardias por médico** y `spread=1` en los detalles.
- A 390 px de ancho, el resumen de cobertura y el rango por médico aparecen antes de la tabla. Al filtrar por Carnaval, la tabla muestra cuatro filas y el CSV sigue incluyendo las 47 asignaciones.
- Una respuesta infactible muestra su cobertura parcial, permite exportar JSON y mantiene el diagnóstico disponible. Una corrida existente se puede abrir en Historial y su entrada se puede recuperar con **Usar como borrador**.

## Entrega 2. Orientar la corrección de casos infactibles

Hoy se muestran campos como `uncoveredDays` y `requiredFlow` sin una indicación clara de qué revisar. Cuando faltan guardias, la cobertura parcial y las fechas afectadas deben aparecer juntas en el resumen.

- Ordenar las fechas no cubiertas cronológicamente y mostrar cada fecha con su periodo. Por ejemplo, **«Falta cubrir el 20 de abril · p2»**.
- Mostrar **«Sin médicos disponibles»** si el diagnóstico o el borrador confirman que la fecha carece de disponibilidad. Para las demás fechas, mostrar **«Quedó sin cubrir con las restricciones actuales»**. Esta segunda situación puede ocurrir aunque haya médicos disponibles para ese día.
- **Revisar disponibilidad** abre la sección Médicos enfocada en el periodo de la fecha seleccionada y conserva el borrador. Editar la disponibilidad invalida el resultado en pantalla. Al volver al Planificador, la persona puede resolver de nuevo. La corrida anterior permanece en Historial.
- Mantener el código y el diagnóstico completo en **Detalles técnicos**, con indicadores textuales además del color.

### Criterios de aceptación

- Con [el caso sin disponibilidad](../../packages/test-data/input/tiny-infeasible-availability.json), se muestran **2 de 3 guardias cubiertas** y la fecha sin médicos disponibles.
- Con [el caso de restricción por periodo](../../packages/test-data/input/tiny-infeasible-per-period.json), se muestra **1 de 2 guardias cubiertas** y se usa el mensaje sobre las restricciones actuales.
- El acceso desde el diagnóstico lleva al bloque correcto sin cambiar la entrada. Después de editar y volver a resolver, Historial conserva los dos intentos.

## Entrega 3. Simplificar Médicos y la navegación móvil

Hoy Médicos muestra todos los periodos de todas las personas a la vez, y el caso anual produce una página difícil de recorrer. En móvil, la navegación y el resultado también pueden desbordar el ancho de la página.

- Mostrar una lista compacta con nombre y número de fechas disponibles por médico. Permitir abrir el detalle de una persona a la vez, agrupado por periodo. Mantener las opciones de alta, edición y eliminación.
- Si se llega desde un diagnóstico, mantener visible el contexto del periodo al elegir el médico cuya disponibilidad se quiere revisar. Al abrir el detalle con teclado, expresar su estado expandido o contraído.
- Hacer accesibles las cuatro secciones a 390 px. Las tablas que necesiten más espacio pueden desplazarse dentro de su contenedor.
- Usar etiquetas en español en los flujos modificados. Mostrar **«Listo para resolver»** y **«188 pares médico–fecha disponibles»** en lugar de **«Ready to solve»** y **«Disponibilidad: 188»**. Identificar la sección activa por texto o estado accesible además del color.

### Criterios de aceptación

- Con el fixture anual, la lista muestra a los 14 médicos. Al abrir otro médico se cierra el anterior, y los cambios de disponibilidad se conservan al alternar entre ellos.
- A 390 px de ancho, las cuatro secciones son accesibles y la página no tiene desplazamiento horizontal. Se puede seleccionar una sección, abrir un detalle y marcar una fecha usando el teclado.

## Verificación por entrega

Probar en escritorio y a 390 px con el fixture anual y los casos infactibles mencionados. Ejecutar las pruebas existentes del frontend y guardar evidencia de los criterios cubiertos. Antes de cerrar el conjunto, repetir el recorrido con Docker Compose y comprobar que el historial permite abrir y restaurar una corrida y que las exportaciones siguen incluyendo los datos completos.
