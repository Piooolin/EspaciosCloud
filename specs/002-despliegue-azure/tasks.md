# Tareas: Despliegue público de la demo en Azure

**Entrada**: `spec.md` y `plan.md` de esta carpeta

## Fase 1: Seguridad y configuración (HU7)

- [X] T041 [HU7] El registro ignora `rol` y crea siempre clientes en `backend/src/auth/auth.service.ts`
- [X] T042 [HU7] Prueba e2e: registro con `rol: "admin"` devuelve rol cliente en `backend/test/e2e/validaciones.e2e-spec.ts`
- [X] T043 [HU7] `JWT_SECRET` obligatorio en producción en `backend/src/auth/auth.module.ts`
- [X] T044 [HU7] Límite de peticiones (`@nestjs/throttler`) en `backend/src/app.module.ts` y `backend/src/auth/auth.controller.ts`
- [X] T045 [P] [HU5] Zona horaria `America/Lima`, CORS y `trust proxy` en `backend/src/main.ts`
- [X] T046 [P] [HU5] `DB_ENCRYPT` en `backend/src/app.module.ts` y variables nuevas en `backend/.env.example`

## Fase 2: Demo identificable (HU6)

- [X] T047 [P] [HU6] Aviso de demo en `frontend/src/AvisoDemo.tsx`, `frontend/src/main.tsx` y `frontend/src/styles.css`
- [X] T048 [P] [HU6] Pago solo con datos *sandbox* en `frontend/src/Pago.tsx`
- [X] T049 [P] [HU5] Ruteo de la SPA en `frontend/public/staticwebapp.config.json` (retirado en specs/003: la web va en GitHub Pages)

## Fase 3: Publicación (HU5)

- [X] T050 README de portafolio (español + resumen en inglés) en `README.md`
- [X] T051 Repositorio público en GitHub y secreto `CI_SA_PASSWORD` para el CI
- [X] T052 Recursos de Azure: App Service F1. Azure SQL y Static Web Apps no estaban disponibles → ver `specs/003-demo-postgresql`
- [ ] T053 Desplegar API y web; verificar SC-006 y SC-007 (continúa en T060–T061 de `specs/003`)
