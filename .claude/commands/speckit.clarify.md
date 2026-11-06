---
description: Resuelve ambigüedades de la especificación
---

## Entrada del usuario

```text
$ARGUMENTS
```

## Pasos

Lee el `spec.md` de la rama actual. Formula hasta 5 preguntas, una a la vez, sobre los puntos ambiguos que más
impactan en el diseño. Registra cada respuesta en `## Clarificaciones` (sesión con fecha) y actualiza las secciones
afectadas. Elimina las marcas `[NEEDS CLARIFICATION]` resueltas.

Respeta siempre `.specify/memory/constitution.md` y `AGENTS.md`.
