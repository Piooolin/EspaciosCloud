# AGENTS.md — EspaciosCloud

Instrucciones para los agentes de codificación (Claude Code, Copilot, Gemini, Cursor, etc.) que trabajan en este
repositorio. Léelas completas antes de proponer o escribir código.

## 1. Qué es el proyecto

EspaciosCloud es una plataforma web de reserva de espacios (canchas sintéticas, salas de ensayo, coworking) con
**precios dinámicos** (*Yield Management*). Es el trabajo final del curso Análisis y Diseño de Sistemas II (USIL).

- Las fases de **Inicio** y **Elaboración** se documentaron con **AUP**, y el caso de uso CU-01 se diseñó con **ICONIX**
  (robustez, secuencias, clases, máquina de estados). Esos documentos son la fuente de verdad del negocio.
- Las fases de **Construcción** y **Transición** se ejecutan con **Spec-Driven Development (SDD)**: primero la
  especificación, después el plan técnico, luego las tareas y, al final, el código.

## 2. Flujo SDD obligatorio

Nunca escribas código de una funcionalidad sin su carpeta `specs/NNN-nombre/` aprobada.

| Paso | Comando (Claude Code) | Artefacto | Regla |
|---|---|---|---|
| 0 | `/speckit.constitution` | `.specify/memory/constitution.md` | Principios no negociables. |
| 1 | `/speckit.specify` | `specs/NNN/spec.md` | **Qué** y **por qué**; sin tecnología. |
| 2 | `/speckit.clarify` | sección *Clarificaciones* de `spec.md` | Resolver toda marca `[NEEDS CLARIFICATION]`. |
| 3 | `/speckit.plan` | `plan.md`, `research.md`, `data-model.md`, `contracts/`, `quickstart.md` | **Cómo**; pasa el *Constitution Check*. |
| 4 | `/speckit.tasks` | `tasks.md` | Tareas pequeñas, ordenadas, con ruta de archivo. |
| 5 | `/speckit.analyze` | informe de consistencia | spec ↔ plan ↔ tareas sin huecos. |
| 6 | `/speckit.implement` | código + pruebas | Marca `[X]` cada tarea terminada. |

Trabaja en la rama de la funcionalidad (`001-reservar-espacio`). Cada tarea terminada = un commit pequeño.

## 3. Pila tecnológica

| Capa | Tecnología | Carpeta |
|---|---|---|
| Frontend | React 18 + Vite + TypeScript | `frontend/` |
| API | NestJS 11 + TypeORM (Node 20/22) | `backend/` |
| Base de datos | SQL Server 2022 (local) / PostgreSQL en Neon (demo pública), según `DB_TYPE` | — |
| Pruebas | Jest + Supertest (backend), e2e en ambos motores | `backend/test/` |
| Despliegue | API en Azure App Service F1 · web en GitHub Pages | `specs/003-demo-postgresql/` |

## 4. Comandos

```bash
# Backend (API en http://localhost:3000/api)
cd backend && npm install && npm run start:dev
npm test            # pruebas unitarias
npm run test:e2e    # pruebas de integración contra SQL Server (usa DB_NAME_TEST)

# Frontend (http://localhost:5173)
cd frontend && npm install && npm run dev
npm run build       # verificación de tipos + build de producción
```

## 5. Mapa del diseño → código (trazabilidad ICONIX)

| Clase de diseño | Archivo |
|---|---|
| ReservaController | `backend/src/reservas/reserva.controller.ts` |
| GestorReserva | `backend/src/reservas/gestor-reserva.service.ts` |
| MotorPrecios / ReglaPrecio | `backend/src/precios/motor-precios.service.ts`, `backend/src/precios/regla-precio.entity.ts` |
| Reserva, Pago, Comprobante | `backend/src/reservas/entidades/*.entity.ts` |
| PasarelaPagoAdapter (IPasarelaPago) | `backend/src/pagos/pasarela-pago.adapter.ts` |
| TemporizadorExpiracion | `backend/src/reservas/temporizador-expiracion.service.ts` |
| PantallaDisponibilidad / Confirmación / Pago / Comprobante | `frontend/src/Reservar.tsx`, `Pago.tsx`, `Comprobante.tsx` |

Mantén estos nombres: el documento ICONIX y la matriz de trazabilidad los citan.

## 6. Convenciones

- Código, comentarios, mensajes de error y textos de interfaz **en español**.
- La lógica de negocio vive en el dominio y en los servicios; los controladores solo validan formato y delegan.
- Solo los repositorios (DAO) tocan la base de datos. Ninguna consulta SQL en controladores.
- Errores de negocio con códigos HTTP del contrato: `409` (franja tomada / tarifa actualizada), `402` (pago
  rechazado), `410` (reserva vencida), `400` (criterios inválidos).
- Montos en soles con 2 decimales (`decimal(10,2)`); fechas `YYYY-MM-DD`; horas enteras 8–21.
- Nunca registres en logs ni persistas datos de tarjeta: la pasarela devuelve un *token*.

## 7. Límites para el agente

- No modifiques `.specify/memory/constitution.md` sin pedirlo explícitamente.
- No cambies el contrato de `specs/*/contracts/` sin actualizar antes `spec.md` y `plan.md`.
- No subas secretos: `.env` está en `.gitignore`; usa `backend/.env.example` como referencia.
- Si una tarea contradice la especificación, detente y pregunta.
