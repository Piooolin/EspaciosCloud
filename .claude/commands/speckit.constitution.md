---
description: Crea o actualiza la constitución del proyecto
---

## Entrada del usuario

```text
$ARGUMENTS
```

## Pasos

Lee `.specify/memory/constitution.md`. Con la descripción del usuario ($ARGUMENTS):
1. Completa o ajusta los principios (cada uno con regla y razón), las restricciones técnicas y la gobernanza.
2. Incrementa la versión de forma semántica y actualiza la fecha de última enmienda.
3. Revisa `.specify/templates/*.md` para que el *Constitution Check* coincida con los principios.
4. Escribe un informe de sincronización como comentario al inicio del archivo.

Respeta siempre `.specify/memory/constitution.md` y `AGENTS.md`.
