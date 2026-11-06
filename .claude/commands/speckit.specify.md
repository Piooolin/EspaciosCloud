---
description: Crea la especificación de una funcionalidad (qué y por qué)
---

## Entrada del usuario

```text
$ARGUMENTS
```

## Pasos

Con la descripción ($ARGUMENTS):
1. Determina el siguiente número NNN y crea la rama `NNN-nombre-corto` y la carpeta `specs/NNN-nombre-corto/`.
2. Copia `.specify/templates/spec-template.md` a `spec.md` y complétalo: historias de usuario priorizadas con
   escenarios Dado/Cuando/Entonces, casos límite, requisitos FR-NNN (citando RF/RN del documento ICONIX/AUP),
   entidades clave y criterios de éxito medibles.
3. NO menciones tecnologías. Marca con `[NEEDS CLARIFICATION: …]` lo que no esté claro (máximo 3).
4. Genera `checklists/requirements.md` y valida la especificación contra él.

Respeta siempre `.specify/memory/constitution.md` y `AGENTS.md`.
