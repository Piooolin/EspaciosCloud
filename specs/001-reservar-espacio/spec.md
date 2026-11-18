# Especificación de funcionalidad: Reservar espacio con tarifa dinámica y pago en línea

**Rama**: `001-reservar-espacio`
**Creada**: 2026-11-05
**Estado**: Aprobada
**Origen**: CU-01 «Reservar espacio» (incluye CU-01.1 «Consultar tarifa dinámica» y CU-01.2 «Pagar reserva»),
documento ICONIX v3 y fase de Elaboración AUP.
**Entrada del usuario**: "El cliente debe poder ver las franjas libres de una cancha con su precio dinámico, reservar
una, pagarla dentro de un plazo y descargar su comprobante, sin que dos clientes reserven la misma franja."

## Escenarios de usuario y pruebas *(obligatorio)*

### Historia de usuario 1 — Consultar disponibilidad con tarifa dinámica (Prioridad: P1)

Como Cliente quiero elegir una cancha y una fecha y ver las franjas del día con su precio y su categoría (valle,
normal, pico) para decidir cuándo jugar.

**Por qué esta prioridad**: sin la grilla no hay reserva; además es el diferencial del negocio (*Yield Management*).

**Prueba independiente**: se consulta una cancha y una fecha futura y se verifica que cada franja libre trae su
precio, su categoría y el desglose de factores, y que las franjas ocupadas aparecen marcadas.

**Escenarios de aceptación**:

1. **Dado** una cancha con tarifa base S/ 80 y una fecha futura sin reservas, **cuando** el Cliente consulta la
   disponibilidad, **entonces** ve 14 franjas (08:00–21:00) con precio = 80 × factor y factor entre 0.70 y 1.80.
2. **Dado** una franja con reserva activa, **cuando** el Cliente consulta, **entonces** esa franja aparece como no
   disponible.
3. **Dado** una fecha pasada, **cuando** el Cliente consulta, **entonces** el sistema rechaza la búsqueda con el
   mensaje "La fecha ya pasó" (curso 2a).

---

### Historia de usuario 2 — Confirmar la reserva y bloquear la franja (Prioridad: P1)

Como Cliente quiero ver el resumen con el desglose del precio y confirmar, para que la franja quede bloqueada a mi
nombre mientras pago.

**Por qué esta prioridad**: es la operación de mayor riesgo (doble reserva, R1) y la que fija el precio cobrado.

**Prueba independiente**: se confirma una franja libre y se verifica que la reserva queda PENDIENTE con un plazo de
10 minutos y el precio del tarifario; una segunda confirmación de la misma franja es rechazada.

**Escenarios de aceptación**:

1. **Dado** una franja libre y la tarifa mostrada vigente, **cuando** el Cliente confirma, **entonces** se registra una
   Reserva PENDIENTE con código, precio, desglose y `fechaLimitePago = ahora + 10 min`.
2. **Dado** que la tarifa cambió desde que se mostró la grilla, **cuando** el Cliente confirma, **entonces** el sistema
   no crea la reserva y responde con el precio anterior, el nuevo y su desglose (curso 7a, aviso E02).
3. **Dado** que otro cliente reservó la franja, **cuando** el Cliente confirma, **entonces** se rechaza sin cobro y se
   informa "Esa franja ya fue reservada" (curso 7b, aviso E01).
4. **Dado** 20 confirmaciones simultáneas sobre la misma franja, **cuando** se procesan, **entonces** exactamente una
   tiene éxito y las demás reciben el aviso E01.

---

### Historia de usuario 3 — Pagar la reserva y obtener el comprobante (Prioridad: P1)

Como Cliente quiero pagar con tarjeta de crédito o débito, o con Yape/Plin, dentro del plazo y descargar mi
comprobante en PDF.

**Por qué esta prioridad**: sin pago no hay ingreso; RF-07 y RF-08 eran los vacíos del prototipo v1.

**Prueba independiente**: se paga una reserva PENDIENTE con una tarjeta de prueba aprobada y se verifica que queda
CONFIRMADA, con su Pago y su Comprobante, y que el PDF se descarga.

**Escenarios de aceptación**:

1. **Dado** una reserva PENDIENTE dentro del plazo, **cuando** la pasarela aprueba el cobro, **entonces** la reserva
   pasa a CONFIRMADA, se registra el Pago con su número de operación y se emite el Comprobante.
2. **Dado** una tarjeta rechazada o una billetera Yape/Plin sin saldo, **cuando** el Cliente paga, **entonces** se
   informa el motivo (aviso E03), la reserva sigue PENDIENTE y el Cliente puede reintentar con el mismo u otro medio
   (curso 10a).
3. **Dado** una reserva CONFIRMADA, **cuando** el Cliente pide el comprobante, **entonces** recibe un PDF con código,
   cancha, fecha, horario, monto y número de operación.

---

### Historia de usuario 4 — Liberar la franja si el Cliente desiste o vence el plazo (Prioridad: P2)

Como negocio quiero que las franjas bloqueadas sin pago vuelvan a estar disponibles.

**Por qué esta prioridad**: evita franjas "secuestradas"; depende de las historias 2 y 3.

**Prueba independiente**: se crea una reserva PENDIENTE, se adelanta su plazo y se verifica que el temporizador la
cancela y la franja vuelve a aparecer libre.

**Escenarios de aceptación**:

1. **Dado** una reserva PENDIENTE, **cuando** el Cliente presiona "Cancelar reserva" en la pantalla de pago, **entonces**
   queda CANCELADA (motivo DESISTIDA) y la franja se libera (curso 9a).
2. **Dado** una reserva PENDIENTE con el plazo vencido, **cuando** corre el temporizador, **entonces** queda CANCELADA
   (motivo VENCIDA) y la franja se libera (curso 10b).
3. **Dado** una reserva con el plazo vencido, **cuando** el Cliente intenta pagar, **entonces** el sistema responde
   "Se agotó el tiempo para pagar" (aviso E04) y no cobra.

### Casos límite

- Dos pestañas del mismo cliente confirman la misma franja: solo una reserva queda activa.
- La pasarela no responde: se trata como rechazo temporal; la reserva sigue PENDIENTE hasta el plazo.
- El pago se aprueba en el último segundo del plazo: se acepta si `ahora ≤ fechaLimitePago` al momento de cobrar.
- El temporizador y el pago actúan a la vez sobre la misma reserva: la transacción garantiza un solo estado final.
- Una reserva cancelada no ocupa la franja: otro cliente puede reservarla de inmediato.

## Requisitos *(obligatorio)*

### Requisitos funcionales

- **FR-001**: El sistema DEBE listar las franjas de 08:00 a 21:00 de una cancha y fecha, marcando las no disponibles. *(RF-01, RF-03)*
- **FR-002**: El sistema DEBE calcular la tarifa de cada franja como tarifa base × factor, donde el factor suma los
  ajustes de antelación (hasta −20 %), ocupación (hasta +50 %) y tipo de hora (valle −15 %, pico +25 %), acotado
  entre 0.70 y 1.80. *(RF-02, RN-02)*
- **FR-003**: El sistema DEBE rechazar fechas u horas pasadas. *(RN-01)*
- **FR-004**: El sistema DEBE mostrar, antes de confirmar, el desglose del precio. *(RF-04)*
- **FR-005**: Al confirmar, el sistema DEBE recalcular la tarifa y, si difiere de la mostrada, devolver la nueva sin
  crear la reserva. *(RF-05, RN-03)*
- **FR-006**: El sistema DEBE impedir dos reservas activas en la misma franja, incluso con solicitudes simultáneas. *(RF-05, RN-04)*
- **FR-007**: El sistema DEBE registrar la reserva como PENDIENTE con su tarifario y un plazo de 10 minutos. *(RF-06, RN-05)*
- **FR-008**: El sistema DEBE cobrar mediante una pasarela externa usando un token, sin recibir datos de tarjeta ni de
  la billetera. Los medios admitidos son tarjeta de crédito o débito y Yape/Plin (celular y código de aprobación);
  ambos se aprueban en el momento, dentro del plazo de pago. *(RF-07, RN-07)*
- **FR-009**: Con pago aprobado, el sistema DEBE confirmar la reserva, registrar el pago y emitir un comprobante PDF. *(RF-08, RN-06)*
- **FR-010**: Con pago rechazado, el sistema DEBE informar el motivo y mantener la reserva PENDIENTE. *(curso 10a)*
- **FR-011**: El sistema DEBE cancelar y liberar la franja cuando el Cliente desiste o vence el plazo. *(RF-09, RN-05)*
- **FR-012**: Solo el dueño de una reserva puede pagarla, cancelarla o descargar su comprobante.

### Entidades clave

- **Espacio**: cancha que se alquila (nombre, tipo, aforo).
- **ReglaPrecio**: parámetros vigentes del motor para un espacio (tarifa base, ajustes, límites del factor).
- **Reserva**: compromiso de un Cliente sobre una franja (código, estado, fecha límite de pago, precio cobrado, tarifario).
- **Tarifario**: desglose del cálculo con el que se cobró (factores y tarifa final); se guarda con la reserva.
- **Pago**: intento de cobro (monto, medio, referencia de la pasarela, estado, motivo de rechazo).
- **Comprobante**: constancia de una reserva confirmada (número, fecha de emisión, monto, número de operación).

## Criterios de éxito *(obligatorio)*

- **SC-001**: La consulta de disponibilidad responde en menos de 3 segundos (p95) con 14 franjas tarifadas.
- **SC-002**: 0 reservas activas duplicadas en una prueba de 20 solicitudes simultáneas sobre la misma franja.
- **SC-003**: El 100 % de las reservas confirmadas tiene un Pago aprobado y un Comprobante.
- **SC-004**: El 100 % de las reservas pendientes vencidas se libera en menos de 2 minutos tras su plazo.
- **SC-005**: Un cliente completa la reserva en 4 pantallas (disponibilidad, confirmación, pago, comprobante).

## Clarificaciones

### Sesión 2026-11-05

- P: ¿Qué medios de pago se incluyen en esta versión? → R: Tarjeta de crédito o débito y Yape/Plin, ambos por la
  pasarela con token. PagoEfectivo queda fuera: se paga después en un agente y no cabe en el plazo de 10 minutos.
  *(Enmienda 2026-11-18: el docente observó que la interfaz mostraba Yape/Plin y el flujo solo aceptaba tarjeta; se
  alinearon requisito, flujo, interfaz y API.)*
- P: ¿Con qué tolerancia se compara la tarifa mostrada con la recalculada? → R: Igualdad al céntimo (S/ 0.01).
- P: ¿La ocupación cuenta las reservas pendientes? → R: Sí; una franja pendiente está bloqueada y cuenta como ocupada.
- P: ¿Cada cuánto corre el temporizador de vencimiento? → R: Cada 60 segundos (diseño ICONIX: `intervaloSeg = 60`).
- P: ¿Qué pasarela se usa en desarrollo? → R: Un adaptador *sandbox* con tarjetas de prueba; la pasarela real (Culqi,
  Niubiz o Izipay) se conecta en Transición cambiando solo el adaptador.

## Supuestos

- El Cliente ya inició sesión (caso de uso "Registrarse e iniciar sesión", implementado en ADS I).
- Las franjas son de una hora y el horario de atención es de 08:00 a 22:00 para todos los espacios.
- Montos en soles (PEN).
