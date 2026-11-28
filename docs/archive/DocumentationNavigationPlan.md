# Plan de mejora del índice de documentación

El índice por tarea y las notas de estado ya están publicados en la [documentación general](../README.md).

## Objetivo

Una persona que llega desde el README o retoma el desarrollo debe poder encontrar una guía de entrada para su tarea y reconocer la última fase entregada.

## Cambios previstos

1. Reorganizar [el índice general](../README.md). Abrir con el estado del proyecto y una tabla de recorridos. Conservar el catálogo por carpeta con enlaces relativos y retirar la secuencia de lectura de 34 documentos. Mover las convenciones de nombres después de los recorridos.
2. Ofrecer cinco recorridos con un primer enlace y hasta dos lecturas complementarias.

   | Tarea | Primera lectura | Para profundizar |
   |---|---|---|
   | Mostrar la demo anual | Guion de la demo | Guía de arranque local |
   | Entender la asignación | Modelo matemático | Especificación de equidad |
   | Ejecutar la app o investigar un error | Guía de arranque local | API y catálogo de errores |
   | Revisar calidad y rendimiento | Checklist de cierre | Protocolo e informe de benchmark |
   | Retomar el desarrollo | Backlog | Roadmap y convenciones de trabajo |

3. Revisar el [roadmap](MvpRoadmap.md), el [índice de producto](../00-product/README.md) y las rutas de implementación. Donde el lenguaje de planificación pueda confundirse con trabajo pendiente, agregar una nota breve de estado y enlazar la evidencia de entrega. Preservar la secuencia histórica de tareas.
4. Alinear las referencias a P2. El [checklist](../00-product/ReleaseChecklist.md#6-smoke-docker-compose) documenta la verificación de P2a. El [backlog](../00-product/BACKLOG.md) reúne el trabajo pendiente, incluidas las preferencias de turno de P2b, cuya especificación sigue pendiente.

## Criterios de cierre

- Desde el índice se llega en un clic al documento principal de cada recorrido.
- Cada entrada del catálogo enlaza un archivo existente. Los enlaces a secciones apuntan a encabezados vigentes.
- El índice y las rutas distinguen P2a entregada de P2b pendiente de especificación. Se puede llegar desde el índice a la evidencia de cierre de P2a.
- La revisión final recorre los cinco caminos desde el índice y contrasta las menciones de estado con el backlog y el checklist.
