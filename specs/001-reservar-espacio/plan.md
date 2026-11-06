# Plan de implementación: Reservar espacio con tarifa dinámica y pago en línea

**Rama**: `001-reservar-espacio` | **Fecha**: 2026-11-05 | **Especificación**: [spec.md](./spec.md)
**Entrada**: especificación de `/specs/001-reservar-espacio/spec.md` + diseño ICONIX v3 (secuencias, clases, estados).

## Resumen

Se evoluciona la plataforma de ADS I (que confirmaba la reserva al instante) hacia el flujo del CU-01 diseñado con
ICONIX: grilla con tarifa dinámica → confirmación con desglose y recálculo → reserva PENDIENTE con plazo de 10 min y
bloqueo por índice único → pago con pasarela (adaptador *sandbox*) → reserva CONFIRMADA con comprobante PDF. Un
temporizador libera cada 60 s las reservas vencidas. El trabajo es *brownfield*: se reutilizan autenticación, espacios
y la interfaz React del prototipo v2.

## Contexto técnico

**Lenguaje/Versión**: TypeScript 5.5 sobre Node.js 22 (backend y frontend)
**Dependencias principales**: NestJS 11, TypeORM 0.3, mssql 11, @nestjs/schedule 6.1 (CommonJS), pdfkit 0.20, React 18, Vite 5
**Almacenamiento**: SQL Server 2022 (base `espacioscloud`; pruebas en `espacioscloud_test`)
**Pruebas**: Jest 29 + ts-jest (unitarias) y Supertest (e2e contra SQL Server real)
**Plataforma objetivo**: navegador moderno + API REST; despliegue en Azure (App Service + Azure SQL)
**Tipo de proyecto**: aplicación web (frontend + backend)
**Metas de rendimiento**: disponibilidad < 3 s (p95); confirmación < 1 s
**Restricciones**: transacción SERIALIZABLE al reservar; datos de tarjeta solo en el navegador (token)
**Escala**: 1 local, 3 canchas, 14 franjas/día por cancha; decenas de clientes concurrentes

## Constitution Check

*GATE: debe pasar antes de la fase 0 y revisarse después del diseño de la fase 1.*

| Principio | Cómo se cumple | Estado |
|---|---|---|
| I. Trazabilidad | Clases con los nombres de ICONIX (ReservaController, GestorReserva, MotorPrecios, PasarelaPagoAdapter, TemporizadorExpiracion); FR citan RF/RN | ✅ |
| II. Integridad transaccional | Índice único filtrado `UQ_reserva_franja_activa` (estado IN pendiente, confirmada) + transacción SERIALIZABLE; prueba de 20 solicitudes simultáneas | ✅ |
| III. Pruebas primero | Unitarias del motor y del dominio; e2e por cada escenario de aceptación | ✅ |
| IV. Seguridad de pagos | El navegador tokeniza; la API recibe `tokenPago`; no hay columnas de tarjeta | ✅ |
| V. Precio explicable | Respuesta 409 `TARIFA_ACTUALIZADA` con desglose; factor acotado [0.70, 1.80] | ✅ |
| VI. Capas y simplicidad | Controlador → GestorReserva → dominio → repositorios; pasarela tras `IPasarelaPago`; sin nuevas capas | ✅ |
| VII. Español y accesible | Mensajes y UI en español; estados con color y texto; diseño responsive existente | ✅ |

## Estructura del proyecto

### Documentación (esta funcionalidad)

```text
specs/001-reservar-espacio/
├── spec.md              # /speckit.specify
├── plan.md              # este archivo (/speckit.plan)
├── research.md          # fase 0
├── data-model.md        # fase 1
├── quickstart.md        # fase 1
├── contracts/
│   └── api-reservas.yaml   # fase 1 (OpenAPI 3.0)
├── checklists/
│   └── requirements.md  # calidad de la especificación
└── tasks.md             # /speckit.tasks
```

### Código fuente (raíz del repositorio)

```text
backend/
├── src/
│   ├── app.module.ts
│   ├── main.ts
│   ├── auth/                         # (existente) registro, login, JwtGuard
│   ├── espacios/                     # Espacio + siembra de canchas y reglas
│   ├── comun/reloj.ts                # Reloj inyectable (pruebas deterministas)
│   ├── precios/
│   │   ├── regla-precio.entity.ts    # ReglaPrecio.calcularFactor()
│   │   └── motor-precios.service.ts  # MotorPrecios.calcularTarifa() → Tarifario
│   ├── pagos/
│   │   ├── pasarela-pago.ts          # IPasarelaPago (puerto)
│   │   └── pasarela-pago.adapter.ts
│   └── reservas/
│       ├── entidades/                # Reserva, Pago, Comprobante
│       ├── errores.ts                # excepciones de negocio → HTTP 402/409/410
│       ├── gestor-reserva.service.ts
│       ├── reserva.controller.ts
│       ├── temporizador-expiracion.service.ts
│       └── comprobante-pdf.service.ts
└── test/
    ├── unit/                         # motor de precios, dominio Reserva
    └── e2e/                          # escenarios de aceptación (Supertest)

frontend/src/
├── api.ts            # cliente REST + tokenizador sandbox
├── Reservar.tsx      # PantallaDisponibilidad + PantallaConfirmacion (modal)
├── Pago.tsx          # PantallaPago (temporizador 10 min)
└── Comprobante.tsx   # PantallaComprobante (descarga PDF)
```

**Decisión de estructura**: aplicación web con `backend/` y `frontend/` (opción 2 de la plantilla), igual que la
línea base de ADS I.

## Fases

- **Fase 0 – Investigación**: ver [research.md](./research.md) (bloqueo concurrente, discretización de la antelación,
  tokenización, temporizador, PDF).
- **Fase 1 – Diseño**: [data-model.md](./data-model.md), [contracts/api-reservas.yaml](./contracts/api-reservas.yaml),
  [quickstart.md](./quickstart.md).
- **Fase 2 – Tareas**: [tasks.md](./tasks.md) (generado con `/speckit.tasks`).

## Seguimiento de complejidad

| Decisión | Por qué se necesita | Alternativa más simple descartada |
|---|---|---|
| Reloj inyectable (`RELOJ`) | Probar vencimientos y antelación sin esperar 10 minutos reales | `new Date()` directo: pruebas lentas e inestables |
| Adaptador de pasarela | Cambiar *sandbox* por Culqi/Niubiz en Transición sin tocar el servicio | Llamar a la pasarela desde GestorReserva: acopla y no se puede probar |
