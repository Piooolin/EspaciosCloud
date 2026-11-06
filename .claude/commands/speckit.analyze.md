---
description: Analiza la consistencia entre spec, plan y tareas
---

## Entrada del usuario

```text
$ARGUMENTS
```

## Pasos

Sin modificar archivos, verifica: cada FR tiene al menos una tarea; cada tarea pertenece a una historia o fase;
no hay contradicciones con la constitución; los nombres coinciden con el diseño ICONIX (AGENTS.md §5). Reporta una
tabla de hallazgos con severidad (CRÍTICO, ALTO, MEDIO, BAJO) y la cobertura de requisitos.

Respeta siempre `.specify/memory/constitution.md` y `AGENTS.md`.
