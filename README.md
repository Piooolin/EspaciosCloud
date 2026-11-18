# EspaciosCloud — Reserva de espacios con tarifa dinámica

Plataforma web para reservar canchas, salas de ensayo y espacios de coworking con **precios dinámicos**
(*Yield Management*). Trabajo final de **Análisis y Diseño de Sistemas II** (USIL, 2026-02).

- **Inicio y Elaboración**: documentados con **AUP**; el caso de uso CU-01 se diseñó con **ICONIX**.
- **Construcción y Transición**: ejecutadas con **Spec-Driven Development (SDD)** usando la estructura de
  [GitHub Spec Kit](https://github.com/github/spec-kit) y el agente **Claude Code** (extensión de VS Code).

## Estructura

```text
AGENTS.md                         ← instrucciones para agentes de código (CLAUDE.md lo importa)
.specify/memory/constitution.md   ← principios no negociables del proyecto
.specify/templates/               ← plantillas de spec, plan y tasks
.claude/commands/speckit.*.md     ← comandos /speckit.* para Claude Code
specs/001-reservar-espacio/       ← spec.md · plan.md · research.md · data-model.md · contracts/ · quickstart.md · tasks.md
backend/                          ← API NestJS 11 + TypeORM + SQL Server
frontend/                         ← React 18 + Vite
.github/workflows/ci.yml          ← integración continua (pruebas y build)
```

## Demostración rápida (Windows)

1. `INICIAR-PLATAFORMA.bat` — compila y abre la API, la web y el navegador.
2. `PREPARAR-DEMO.bat` — limpia las reservas y carga datos de ejemplo.
3. Sigue el guion de [DEMO.md](DEMO.md).

## Puesta en marcha

1. Ejecuta `setup-bd.sql` en SQL Server (crea `espacioscloud`, `espacioscloud_test` y el login de la app).
2. Copia `backend/.env.example` a `backend/.env` y completa `DB_PASSWORD` y `JWT_SECRET`.
3. Instala y ejecuta:

```bash
cd backend && npm install && npm run start:dev     # API en http://localhost:3000/api
cd frontend && npm install && npm run dev          # Web en http://localhost:5173
```

Botón **Cliente demo** en la pantalla de inicio para entrar con la cuenta sembrada.

## Pruebas

```bash
cd backend
npm test           # 15 pruebas unitarias (motor de precios y máquina de estados de Reserva)
npm run test:e2e   # 29 pruebas e2e contra SQL Server (escenarios HU1–HU4 de spec.md, concurrencia y validaciones)
```

Medios de pago de la pasarela *sandbox*:
- Tarjeta de crédito o débito: `4111 1111 1111 1111` (aprobada), `4000 0000 0000 0002` (rechazada),
  `4000 0000 0000 0119` (sin respuesta).
- Yape/Plin: celular `987 654 321` y código `123456` (aprobado); un celular terminado en `0002` se rechaza por saldo
  insuficiente.

## API (contrato completo en `specs/001-reservar-espacio/contracts/api-reservas.yaml`)

| Método | Ruta | Paso de CU-01 |
|---|---|---|
| GET | `/api/espacios/:id/disponibilidad?fecha=` | 1–3 · grilla con tarifa dinámica y desglose |
| POST | `/api/reservas` 🔒 | 6–8 · reserva PENDIENTE (10 min); 409 `TARIFA_ACTUALIZADA` / `FRANJA_TOMADA` |
| POST | `/api/reservas/:id/pagar` 🔒 | 9–11 · pago con token; 402 rechazo, 410 vencida |
| GET | `/api/reservas/:id/comprobante` 🔒 | 12 · comprobante PDF |
| PATCH | `/api/reservas/:id/cancelar` 🔒 | 9a · el Cliente desiste |
| GET | `/api/reservas/mias` 🔒 | estados de las reservas del usuario |
