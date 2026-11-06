---
description: Ejecuta las tareas de tasks.md
---

## Entrada del usuario

```text
$ARGUMENTS
```

## Pasos

1. Verifica que `checklists/` esté completo; si no, pregunta antes de seguir.
2. Ejecuta las tareas de `tasks.md` fase por fase respetando dependencias; las marcadas [P] pueden ir en paralelo.
3. En cada historia: escribe primero las pruebas, luego el código hasta que pasen.
4. Marca `[X]` cada tarea terminada en `tasks.md` y haz un commit pequeño por tarea o grupo.
5. Al final ejecuta `npm test`, `npm run test:e2e` y `npm run build`, y reporta el resultado.

Respeta siempre `.specify/memory/constitution.md` y `AGENTS.md`.
