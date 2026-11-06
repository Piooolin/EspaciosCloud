---
description: Genera el plan técnico de implementación
---

## Entrada del usuario

```text
$ARGUMENTS
```

## Pasos

Con el `spec.md` aprobado y los detalles técnicos ($ARGUMENTS):
1. Copia `.specify/templates/plan-template.md` a `plan.md`; completa el contexto técnico y la estructura del proyecto.
2. Evalúa el *Constitution Check*; si algún principio falla, justifícalo en "Seguimiento de complejidad" o detente.
3. Fase 0: escribe `research.md` (decisión, razón, alternativas) para cada incógnita técnica.
4. Fase 1: escribe `data-model.md`, `contracts/` (OpenAPI) y `quickstart.md`.
5. Actualiza la sección de tecnologías de `AGENTS.md` si cambió la pila.

Respeta siempre `.specify/memory/constitution.md` y `AGENTS.md`.
