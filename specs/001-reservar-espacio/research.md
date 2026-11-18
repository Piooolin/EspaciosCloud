# Investigación (fase 0): Reservar espacio

## D1. Bloqueo concurrente de la franja

- **Decisión**: índice único **filtrado** en SQL Server sobre `(espacioId, fecha, hora)` con
  `WHERE estado IN ('pendiente','confirmada')`, y la inserción dentro de una transacción `SERIALIZABLE`. Los errores
  2627/2601 se traducen a `409 FRANJA_TOMADA`.
- **Razón**: la base de datos es la única que ve todas las solicitudes; un "SELECT y luego INSERT" deja una ventana de
  carrera. El filtro permite que una reserva cancelada no ocupe la franja.
- **Alternativas**: bloqueo en memoria (no sirve con 2 instancias de App Service); bloqueo optimista con versión
  (requiere una fila por franja que hoy no existe).

## D2. Recálculo de tarifa y antelación discreta

- **Decisión**: la antelación se mide en **horas completas** hasta el inicio de la franja (`Math.floor`). La tarifa
  recalculada se compara con la mostrada al céntimo.
- **Razón**: con antelación continua, el precio cambiaría unos céntimos cada minuto y el curso 7a se dispararía sin
  motivo de negocio. Con horas completas, solo cambia si sube la ocupación o se cruza una hora.
- **Alternativas**: tolerancia de ±1 %: oculta cambios reales de ocupación (incumple el principio V).

## D3. Tokenización del pago

- **Decisión**: el navegador convierte la tarjeta en un `tokenPago` (`tkn_test_<últimos4>_<aleatorio>`) con un
  tokenizador *sandbox* que imita a Culqi.js/Niubiz; la API solo recibe el token. `PasarelaPagoAdapter`
  implementa `IPasarelaPago` con tarjetas de prueba:

  | Tarjeta de prueba | Resultado |
  |---|---|
  | 4111 1111 1111 1111 | Aprobada |
  | 4000 0000 0000 0002 | Rechazada: "Fondos insuficientes" |
  | 4000 0000 0000 0119 | Pasarela sin respuesta (tiempo agotado) |

- **Razón**: cumple PCI DSS (principio IV) y permite probar los cursos 10 y 10a sin terceros.
- **Alternativas**: enviar el número de tarjeta a la API (prohibido por la constitución).

## D9. Pago con Yape/Plin (enmienda 2026-11-18)

- **Decisión**: el Cliente ingresa su celular y el código de aprobación de 6 dígitos que genera en su app; el
  tokenizador *sandbox* devuelve `tkn_yape_<últimos4 del celular>_<aleatorio>`. La API acepta `medio = yape` solo
  con un token `tkn_yape_…` (y `tarjeta` solo con `tkn_test_…`). En el *sandbox*, un celular terminado en 0002
  se rechaza por saldo insuficiente y uno terminado en 0119 simula la pasarela sin respuesta.
- **Razón**: la interfaz mostraba Yape/Plin pero el flujo solo aceptaba tarjeta (observación del docente). Yape/Plin
  se aprueba en el momento, igual que la tarjeta, así que cabe en el plazo de 10 minutos.
- **Alternativas**: PagoEfectivo (código CIP pagado después en un agente): descartado porque no cabe en el plazo de
  pago de 10 minutos; ocultar Yape/Plin de la interfaz (descartado: muchos clientes no tienen tarjeta de crédito).

## D4. Temporizador de vencimiento

- **Decisión**: `@nestjs/schedule` con `@Interval(60000)` en `TemporizadorExpiracion`, que llama a
  `GestorReserva.liberarReservasVencidas()`. La actualización usa
  `UPDATE … WHERE estado='pendiente' AND fechaLimitePago < @ahora`, idempotente entre instancias.
- **Razón**: coincide con el diseño (intervaloSeg = 60) y cumple SC-004 (< 2 min).
- **Alternativas**: Azure Functions con disparador de tiempo (se evalúa en Transición si se escala).

## D5. Comprobante en PDF

- **Decisión**: `pdfkit` genera el PDF en memoria en `GET /api/reservas/:id/comprobante`.
- **Razón**: librería madura, sin dependencias nativas; el comprobante no se almacena, se regenera desde los datos.

## D6. Reloj inyectable

- **Decisión**: proveedor `RELOJ` con `ahora(): Date`; en e2e se reemplaza por un reloj controlable.
- **Razón**: probar el vencimiento de 10 minutos y la antelación de forma determinista.

## D7. Versión de @nestjs/schedule (hallazgo durante la implementación)

- **Decisión**: fijar `@nestjs/schedule@6.1` en lugar de la 12.x.
- **Razón**: la 12.x se publica solo como módulo ES y Jest (ts-jest en CommonJS) no puede cargarla; la 6.1 es
  compatible con NestJS 11 y con las pruebas. Detectado en T035 al ejecutar `npm run test:e2e`.
- **Alternativas**: configurar Jest en modo ESM (más complejo, sin beneficio para el curso).

## D8. SET QUOTED_IDENTIFIER para el índice filtrado

- **Decisión**: todo script SQL que modifique `reservas` se ejecuta con `QUOTED_IDENTIFIER ON` (`sqlcmd -I`).
- **Razón**: SQL Server exige esa opción para escribir en tablas con índices filtrados (error 1934). La API
  (driver `mssql`) ya la usa por defecto.
