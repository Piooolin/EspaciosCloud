# EspaciosCloud — Reserva de espacios con tarifa dinámica

[![CI](https://github.com/Piooolin/EspaciosCloud/actions/workflows/ci.yml/badge.svg)](https://github.com/Piooolin/EspaciosCloud/actions/workflows/ci.yml)

**Demo en vivo: https://piooolin.github.io/EspaciosCloud/** · API: `https://espacioscloud-api-l6kue.azurewebsites.net/api/espacios`

Plataforma web para reservar canchas sintéticas, salas de ensayo y espacios de coworking con **precios dinámicos**
(*Yield Management*): la tarifa de cada hora cambia según la antelación, la ocupación del día y si es hora pico o
valle, y el cliente ve siempre el desglose del cálculo antes de pagar.

> **English summary** — EspaciosCloud is a booking platform for sports courts and shared spaces with **dynamic
> pricing**. Built with **NestJS 11 + TypeORM** (SQL Server 2022 or PostgreSQL) and **React 18 + Vite**; the live demo runs on
> **Azure App Service**, **Neon PostgreSQL** and **GitHub Pages**. It guarantees no double bookings under concurrency (filtered unique index +
> `SERIALIZABLE` transactions: 20 simultaneous requests → exactly 1 booking), includes a sandbox payment gateway,
> PDF receipts and a 10-minute payment hold. The project was analysed with **AUP/ICONIX** and implemented with
> **Spec-Driven Development** (GitHub Spec Kit + Claude Code). 45 automated tests run on every push (GitHub Actions).

![Portada pública de EspaciosCloud](docs/evidencias/capturas/00_portada.jpg)

## Pruébalo

Es una **demo de portafolio**: los pagos son simulados y nunca se cobra nada.

1. Abre la demo y elige una cancha: no necesitas cuenta para ver horarios y precios. Si la API estaba dormida
   (plan gratuito), la primera carga puede tardar hasta un minuto; la página lo avisa.
2. Elige el día, el momento (mañana, tarde o noche) y la hora; pulsa **Reservar** y entra con **Cliente demo**
   (o crea tu propia cuenta).
3. Paga con la tarjeta de prueba **4111 1111 1111 1111** (titular cualquiera, vencimiento futuro, CVV `123`).
4. Descarga el comprobante en PDF.

| Dato de prueba | Resultado |
|---|---|
| Tarjeta `4111 1111 1111 1111` | Pago aprobado |
| Tarjeta `4000 0000 0000 0002` | Rechazado por fondos insuficientes |
| Tarjeta `4000 0000 0000 0119` | La pasarela no responde |
| Yape/Plin: celular `987 654 321`, código `123456` | Pago aprobado |
| Yape/Plin: celular `987 650 002`, código `123456` | Rechazado por saldo insuficiente |

El botón **Admin demo** (en **Ingresar**) abre la consola de administración (panel de reservas y análisis de tarifas).

![Página de la cancha: día, momento del día, hora y ubicación de la sede](docs/evidencias/capturas/00_cancha.jpg)

En el celular la misma página se adapta desde 360 px de ancho:

<p align="center">
  <img src="docs/evidencias/capturas/13_P01_movil.png" alt="Página de la cancha en el celular" width="300">
</p>

Al final de la portada están el contacto, las redes y el pie con los textos legales (política de privacidad,
términos y libro de reclamaciones). La empresa y sus datos son ficticios: al pulsar un contacto o una red se avisa
que es una cuenta de demostración.

![Sección de contacto y pie de página](docs/evidencias/capturas/00_contacto.jpg)

![Página legal: política de privacidad](docs/evidencias/capturas/00_legal.jpg)

## Qué resuelve

| Problema | Cómo lo resuelve |
|---|---|
| Una hora vacía es ingreso perdido (bien perecedero) | Precio más bajo en horas valle y con poca ocupación; más alto en hora pico |
| Dos clientes reservan la misma hora | Índice único filtrado + transacción `SERIALIZABLE`: 20 solicitudes simultáneas → 1 reserva |
| El cliente desconfía de un precio que cambia | Desglose visible del cálculo; si la tarifa cambia antes de pagar, se avisa y se pide confirmar |
| Reservas que nunca se pagan | La reserva queda pendiente 10 minutos y luego se libera sola |

Regla de precio (RN-02): `factor = 1 − antelación (hasta 0.20) + ocupación (hasta 0.50) ± tipo de hora
(pico +0.25, valle −0.15)`, acotado entre **0.70** y **1.80**.

## Arquitectura

```text
Navegador ──HTTPS──► GitHub Pages                         React 18 + Vite + TypeScript
              │
              └─────► Azure App Service F1 (Brasil Sur)   API NestJS 11 + TypeORM (Node 22)
                              │  TLS
                              ▼
                      Neon PostgreSQL (São Paulo)         en local: SQL Server 2022
```

La API funciona igual sobre **SQL Server** o **PostgreSQL** (`DB_TYPE`): el índice único parcial y la transacción
`SERIALIZABLE` protegen contra la doble reserva en ambos motores, y el CI corre la suite e2e contra los dos.

| Capa | Tecnología |
|---|---|
| Frontend | React 18, Vite, TypeScript, CSS propio (modo claro/oscuro, adaptable desde 360 px) |
| API | NestJS 11, TypeORM, JWT, bcrypt, PDFKit, límite de peticiones por IP |
| Base de datos | SQL Server 2022 (local) / PostgreSQL en Neon (demo pública) |
| Pruebas | Jest + Supertest: 15 unitarias y 30 e2e, contra SQL Server y PostgreSQL |
| CI/CD | GitHub Actions: build y pruebas en cada push; la web se publica sola en GitHub Pages |

## Metodología

- **Inicio y Elaboración** con **AUP**; el caso de uso CU-01 «Reservar espacio» se diseñó con **ICONIX**
  (robustez, secuencias, clases y máquina de estados).
- **Construcción y Transición** con **Spec-Driven Development**, usando la estructura de
  [GitHub Spec Kit](https://github.com/github/spec-kit) y el agente **Claude Code**: primero la especificación,
  luego el plan técnico, las tareas y, al final, el código y sus pruebas.

```text
AGENTS.md                         ← instrucciones para agentes de código (CLAUDE.md lo importa)
.specify/memory/constitution.md   ← principios no negociables del proyecto
.claude/commands/speckit.*.md     ← comandos /speckit.* para Claude Code
specs/001-reservar-espacio/       ← CU-01: spec · plan · research · data-model · contrato API · tareas (40/40)
specs/002-despliegue-azure/       ← despliegue público: seguridad y configuración de nube
specs/003-demo-postgresql/        ← soporte de PostgreSQL, Neon y GitHub Pages
specs/004-interfaz-publica/       ← portada pública y reserva por día → momento → hora
specs/005-mapa-sedes/             ← mapa de sedes (Leaflet + OpenStreetMap) con horarios y servicios
specs/006-contacto-legal/          ← contacto, redes, política de privacidad, términos y libro de reclamaciones
backend/                          ← API NestJS
frontend/                         ← web React
docs/evidencias/                  ← capturas de pantalla, artefactos SDD y resultado de las pruebas
```

## Ejecutar en local

Requisitos: Node 22 y SQL Server 2022 con autenticación mixta.

1. Ejecuta `setup-bd.sql` en SQL Server (crea `espacioscloud`, `espacioscloud_test` y el login de la app).
2. Copia `backend/.env.example` a `backend/.env` y completa `DB_PASSWORD` y `JWT_SECRET`.
3. Instala y ejecuta:

```bash
cd backend && npm install && npm run start:dev     # API en http://localhost:3000/api
cd frontend && npm install && npm run dev          # Web en http://localhost:5173
```

En Windows también puedes usar `INICIAR-PLATAFORMA.bat` y seguir el guion de [DEMO.md](DEMO.md).

## Pruebas

```bash
cd backend
npm test           # 15 pruebas unitarias (motor de precios y máquina de estados de la reserva)
npm run test:e2e   # 30 pruebas e2e (escenarios de spec.md, concurrencia y validaciones)
                   # con DB_TYPE=postgres corren contra PostgreSQL
```

## API

Contrato completo en [`specs/001-reservar-espacio/contracts/api-reservas.yaml`](specs/001-reservar-espacio/contracts/api-reservas.yaml).

| Método | Ruta | Qué hace |
|---|---|---|
| GET | `/api/espacios/:id/disponibilidad?fecha=` | Grilla del día con tarifa dinámica y desglose |
| POST | `/api/reservas` 🔒 | Reserva pendiente por 10 min; 409 `TARIFA_ACTUALIZADA` / `FRANJA_TOMADA` |
| POST | `/api/reservas/:id/pagar` 🔒 | Pago con token; 402 rechazado, 410 vencida |
| GET | `/api/reservas/:id/comprobante` 🔒 | Comprobante PDF |
| PATCH | `/api/reservas/:id/cancelar` 🔒 | El cliente desiste y la hora queda libre |
| GET | `/api/reservas/mias` 🔒 | Reservas del usuario y su estado |

## Seguridad de la demo

- La tarjeta se convierte en un *token* en el navegador: la API solo recibe y guarda los últimos 4 dígitos.
- El formulario de pago solo acepta los datos de prueba de la tabla de arriba.
- Contraseñas con bcrypt, sesiones con JWT, secretos solo en la configuración de Azure; CORS limitado a la web.
- El registro público siempre crea clientes; límite de 10 intentos por minuto en registro e inicio de sesión.

## Créditos

Mapa: [Leaflet](https://leafletjs.com) con datos y teselas de © [OpenStreetMap](https://www.openstreetmap.org/copyright).
Las sedes, la empresa (EspaciosCloud S.A.C., RUC 20999999991), el correo, el teléfono y las redes de la demo son ficticios.

### Fotos

Fotos de [Unsplash](https://unsplash.com) (licencia Unsplash), en `frontend/public/img/`:

| Archivo | Autor |
|---|---|
| `jugador-noche.jpg` | [@sammyswae](https://unsplash.com/@sammyswae) |
| `balon-luces.jpg` | [@inventorb](https://unsplash.com/@inventorb) |
| `jugada-pies.jpg` | [@nebbbiia](https://unsplash.com/@nebbbiia) |
| `cancha-a.jpg` | [@sarpit](https://unsplash.com/@sarpit) |
| `cancha-b.jpg` | [@rovimatilla](https://unsplash.com/@rovimatilla) |
| `cancha-c.jpg` | [@alamanga](https://unsplash.com/@alamanga) |

## Autor

Proyecto académico del curso **Análisis y Diseño de Sistemas II** — Universidad San Ignacio de Loyola (USIL),
Ingeniería de Sistemas de Información, 2026-02.
