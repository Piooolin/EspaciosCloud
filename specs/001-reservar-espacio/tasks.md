# Tareas: Reservar espacio con tarifa dinámica y pago en línea

**Entrada**: documentos de diseño de `/specs/001-reservar-espacio/`
**Prerrequisitos**: plan.md, spec.md, research.md, data-model.md, contracts/api-reservas.yaml
**Estado**: 40/40 tareas completadas · 15 pruebas unitarias y 29 e2e en verde (2026-11-18)

**Formato**: `[ID] [P?] [Historia] Descripción`
- **[P]**: se puede ejecutar en paralelo (archivos distintos, sin dependencias)
- **[HUn]**: historia de usuario de spec.md a la que pertenece la tarea

---

## Fase 1: Preparación (infraestructura compartida)

- [X] T001 Crear las bases `espacioscloud` y `espacioscloud_test` y dar `db_owner` al login de la aplicación en `setup-bd.sql`
- [X] T002 Agregar dependencias `@nestjs/schedule` y `pdfkit`; y de desarrollo `jest`, `ts-jest`, `supertest`, `@nestjs/testing` en `backend/package.json`
- [X] T003 [P] Configurar Jest (unit y e2e) en `backend/jest.config.js` y `backend/test/jest-e2e.config.js`
- [X] T004 [P] Actualizar `backend/.env.example` con `DB_NAME=espacioscloud` y `DB_NAME_TEST=espacioscloud_test`

## Fase 2: Base (bloquea a todas las historias)

- [X] T005 Crear el reloj inyectable `RELOJ` en `backend/src/comun/reloj.ts`
- [X] T006 [P] Crear la entidad `ReglaPrecio` con `calcularFactor()` en `backend/src/precios/regla-precio.entity.ts`
- [X] T007 [P] Crear `MotorPrecios.calcularTarifa()` que devuelve el `Tarifario` en `backend/src/precios/motor-precios.service.ts`
- [X] T008 [P] Prueba unitaria del motor: límites 0.70/1.80, valle, pico, antelación en horas completas en `backend/test/unit/motor-precios.spec.ts`
- [X] T009 Crear entidades `Reserva` (con índice único filtrado), `Pago` y `Comprobante` en `backend/src/reservas/entidades/`
- [X] T010 [P] Prueba unitaria de transiciones de `Reserva` (confirmar, cancelar, vencer, transición inválida) en `backend/test/unit/reserva.spec.ts`
- [X] T011 Crear excepciones de negocio (`FechaInvalida`, `TarifaActualizada`, `FranjaTomada`, `PagoRechazado`, `ReservaVencida`) en `backend/src/reservas/errores.ts`
- [X] T012 Sembrar canchas y una `ReglaPrecio` vigente por cancha en `backend/src/espacios/espacios.service.ts`
- [X] T013 Registrar `PreciosModule`, `PagosModule`, `ReservasModule` y `ScheduleModule` en `backend/src/app.module.ts`; retirar la reserva inmediata de la línea base

**Punto de control**: el backend arranca y crea las tablas `reglas_precio`, `reservas`, `pagos`, `comprobantes`.

## Fase 3: Historia de usuario 1 — Consultar disponibilidad con tarifa dinámica (P1) 🎯 MVP

**Objetivo**: grilla del día con precio, categoría y desglose por franja.
**Prueba independiente**: `GET /api/espacios/1/disponibilidad?fecha=<futura>` devuelve 14 franjas tarifadas.

- [X] T014 [P] [HU1] Prueba e2e: grilla de 14 franjas, franja ocupada marcada, fecha pasada → 400 en `backend/test/e2e/disponibilidad.e2e-spec.ts`
- [X] T015 [HU1] Implementar `GestorReserva.consultarDisponibilidad()` (ocupación con reservas activas) en `backend/src/reservas/gestor-reserva.service.ts`
- [X] T016 [HU1] Exponer `GET /espacios` y `GET /espacios/:id/disponibilidad` en `backend/src/reservas/reserva.controller.ts`
- [X] T017 [HU1] Mostrar el desglose por franja y el aviso de fecha inválida en `frontend/src/Reservar.tsx`

## Fase 4: Historia de usuario 2 — Confirmar la reserva y bloquear la franja (P1)

**Objetivo**: reserva PENDIENTE con plazo de 10 min; recálculo de tarifa; sin dobles reservas.
**Prueba independiente**: confirmar una franja libre → 201; repetir → 409 FRANJA_TOMADA.

- [X] T018 [P] [HU2] Prueba e2e: reserva pendiente, tarifa actualizada (409), franja tomada (409) y 20 solicitudes simultáneas → 1 éxito en `backend/test/e2e/reservar.e2e-spec.ts`
- [X] T019 [HU2] Implementar `GestorReserva.reservar()` con recálculo, transacción SERIALIZABLE y traducción de errores 2627/2601
- [X] T020 [HU2] Exponer `POST /reservas` en `reserva.controller.ts` y mapear excepciones a 400/409
- [X] T021 [HU2] Conectar el modal de confirmación (desglose, aviso E02 de tarifa actualizada, aviso E01 de franja tomada) en `frontend/src/Reservar.tsx` y `frontend/src/api.ts`

## Fase 5: Historia de usuario 3 — Pagar la reserva y obtener el comprobante (P1)

**Objetivo**: pago tokenizado, reserva CONFIRMADA, comprobante PDF.
**Prueba independiente**: pagar con tarjeta 4111… → 200 y PDF; con 4000…0002 → 402.

- [X] T022 [P] [HU3] Definir el puerto `IPasarelaPago` en `backend/src/pagos/pasarela-pago.ts`
- [X] T023 [P] [HU3] Implementar `PasarelaPagoAdapter` (aprobada / rechazada / sin respuesta) en `backend/src/pagos/pasarela-pago.adapter.ts`
- [X] T024 [P] [HU3] Prueba e2e: pago aprobado, pago rechazado con reintento, comprobante PDF y acceso de otro usuario (403) en `backend/test/e2e/pagar.e2e-spec.ts`
- [X] T025 [HU3] Implementar `GestorReserva.pagar()` (registrar Pago, confirmar, emitir Comprobante en una transacción)
- [X] T026 [HU3] Implementar `ComprobantePdfService` con pdfkit en `backend/src/reservas/comprobante-pdf.service.ts`
- [X] T027 [HU3] Exponer `POST /reservas/:id/pagar` y `GET /reservas/:id/comprobante` en `reserva.controller.ts`
- [X] T028 [HU3] Integrar `Pago.tsx` (tokenizador sandbox, aviso E03, reintento) y `Comprobante.tsx` (descarga del PDF real)

## Fase 6: Historia de usuario 4 — Liberar la franja si el Cliente desiste o vence el plazo (P2)

**Objetivo**: ninguna franja queda bloqueada sin pago.
**Prueba independiente**: adelantar el reloj 11 min y ejecutar el temporizador → reserva CANCELADA y franja libre.

- [X] T029 [P] [HU4] Prueba e2e: cancelar (desistida), vencer con el temporizador, pagar vencida → 410 en `backend/test/e2e/vencimiento.e2e-spec.ts`
- [X] T030 [HU4] Implementar `GestorReserva.cancelar()` y `GestorReserva.liberarReservasVencidas()`
- [X] T031 [HU4] Implementar `TemporizadorExpiracion` con `@Interval(60000)` en `backend/src/reservas/temporizador-expiracion.service.ts`
- [X] T032 [HU4] Exponer `PATCH /reservas/:id/cancelar` y mostrar el aviso E04 en `frontend/src/Pago.tsx`
- [X] T033 [HU4] Mostrar estados pendiente / confirmada / cancelada en `frontend/src/MisReservas.tsx`

## Fase 7: Pulido y transversal

- [X] T034 [P] Actualizar `README.md` y `quickstart.md` con los pasos de ejecución y las tarjetas de prueba
- [X] T035 Ejecutar `npm test`, `npm run test:e2e` y `npm run build` (backend y frontend) sin errores
- [X] T036 Recorrer el quickstart en el navegador y capturar las pantallas P01–P04 y E01–E04

## Fase 8: Enmienda 2026-11-18 — medio de pago Yape/Plin (observación del docente)

**Objetivo**: que requisito, flujo, interfaz y API digan lo mismo sobre los medios de pago (spec.md FR-008, research.md D9).

- [X] T037 [P] [HU3] Pruebas e2e: Yape/Plin aprobado, sin saldo y token de otro medio en `backend/test/e2e/pagar.e2e-spec.ts`
- [X] T038 [HU3] Aceptar `medio = yape` con token `tkn_yape_…` en `GestorReserva.pagar()` y el adaptador *sandbox*
- [X] T039 [HU3] Pestaña «Yape / Plin» (celular y código de aprobación) en `frontend/src/Pago.tsx`; se retira PagoEfectivo
- [X] T040 Comprobante PDF con el medio de pago; README y quickstart actualizados; 44 pruebas en verde

## Dependencias y orden de ejecución

- Fase 1 → Fase 2 → (HU1 → HU2 → HU3 → HU4) → Fase 7.
- HU2 depende de HU1 (usa la misma tarifa); HU3 depende de HU2 (necesita una reserva pendiente); HU4 depende de HU2.
- Dentro de cada historia: pruebas [P] primero (deben fallar), luego servicio → controlador → interfaz.

## Estrategia de implementación

1. MVP = Fases 1–3 (consulta con tarifa dinámica) → demostrar.
2. Agregar HU2 y HU3 → flujo completo de reserva pagada → demostrar (hito IOC).
3. Agregar HU4 → franjas siempre liberadas → pulido y transición.
