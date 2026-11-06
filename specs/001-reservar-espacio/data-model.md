# Modelo de datos (fase 1): Reservar espacio

Derivado del modelo de dominio actualizado (ICONIX, Fase II) y del diagrama de clases de dominio (Fase III).

## Tablas

### `espacios` (existente)
| Columna | Tipo | Regla |
|---|---|---|
| id | int PK identity | |
| nombre | nvarchar(255) | |
| tipo | nvarchar(255) | p. ej. "Fútbol 7" |
| tarifaBase | decimal(10,2) | > 0 |
| aforo | int | > 0 |

### `reglas_precio` (nueva) — ReglaPrecio
| Columna | Tipo | Valor por defecto |
|---|---|---|
| id | int PK | |
| espacioId | int FK → espacios | |
| tarifaBase | decimal(10,2) | la del espacio |
| ajusteAntelacionMax | decimal(4,2) | 0.20 |
| ajusteOcupacionMax | decimal(4,2) | 0.50 |
| ajusteHoraPico | decimal(4,2) | 0.25 |
| ajusteHoraValle | decimal(4,2) | 0.15 |
| factorMinimo / factorMaximo | decimal(4,2) | 0.70 / 1.80 |
| horasPico / horasValle | nvarchar(60) | "18,19,20,21" / "8,9,10,14,15" |
| vigente | bit | 1 |

### `reservas` (modificada) — Reserva + Tarifario embebido
| Columna | Tipo | Regla |
|---|---|---|
| id | int PK | |
| codigo | nvarchar(20) UNIQUE | `EC-AAMMDD-XXXX` |
| usuarioId | int | dueño (FK lógica a usuarios) |
| espacioId | int | |
| fecha | nvarchar(10) | `YYYY-MM-DD`, no pasada |
| hora | int | 8–21 |
| cliente | nvarchar(255) | nombre en el comprobante |
| estado | nvarchar(12) | `pendiente` · `confirmada` · `cancelada` |
| motivoCancelacion | nvarchar(12) NULL | `desistida` · `vencida` |
| fechaRegistro | datetime2 | |
| fechaLimitePago | datetime2 | fechaRegistro + 10 min |
| precio | decimal(10,2) | precio cobrado (RN-03) |
| tarifaBase, factorAntelacion, factorOcupacion, factorTipoHora, factorTotal | decimal(10,4) | desglose del Tarifario |
| categoria | nvarchar(8) | valle · normal · pico |

**Índice**: `UQ_reserva_franja_activa` UNIQUE (espacioId, fecha, hora) WHERE estado IN ('pendiente','confirmada').

### `pagos` (nueva) — Pago
| Columna | Tipo | Regla |
|---|---|---|
| id | int PK | |
| reservaId | int FK → reservas | 0..* pagos por reserva (reintentos) |
| monto | decimal(10,2) | = reserva.precio |
| medio | nvarchar(12) | `tarjeta` |
| ultimos4 | nvarchar(4) | solo para mostrar |
| referenciaPasarela | nvarchar(40) NULL | número de operación si se aprobó |
| estado | nvarchar(10) | `aprobado` · `rechazado` |
| motivoRechazo | nvarchar(120) NULL | |
| fechaPago | datetime2 | |

### `comprobantes` (nueva) — Comprobante
| Columna | Tipo | Regla |
|---|---|---|
| id | int PK | |
| numero | nvarchar(20) UNIQUE | `C001-000001` |
| reservaId | int UNIQUE | 0..1 por reserva |
| fechaEmision | datetime2 | |
| montoTotal | decimal(10,2) | |
| nroOperacion | nvarchar(40) | del pago aprobado |

## Transiciones de estado de Reserva

```text
(inicio) --reservar()--> PENDIENTE
PENDIENTE --pagoAprobado [ahora ≤ límite]--> CONFIRMADA   (registra Pago aprobado + Comprobante)
PENDIENTE --pagoRechazado [ahora ≤ límite]--> PENDIENTE   (registra Pago rechazado)
PENDIENTE --cancelar()--> CANCELADA (motivo desistida)
PENDIENTE --vencer() [ahora > límite]--> CANCELADA (motivo vencida)
```

Cualquier otra transición lanza `TransicionInvalida` (HTTP 409).
