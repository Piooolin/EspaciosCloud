---
description: Genera la lista de tareas ejecutables
---

## Entrada del usuario

```text
$ARGUMENTS
```

## Pasos

Lee `plan.md`, `spec.md`, `data-model.md` y `contracts/`. Escribe `tasks.md` con la plantilla
`.specify/templates/tasks-template.md`: fases Preparación → Base → una fase por historia de usuario (en orden de
prioridad) → Pulido. Cada tarea: `- [ ] Tnnn [P] [HUn] descripción con ruta de archivo`. Las pruebas de cada historia
van antes de su implementación. Incluye dependencias y estrategia MVP.

Respeta siempre `.specify/memory/constitution.md` y `AGENTS.md`.
