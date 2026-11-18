# Guion de demostración — EspaciosCloud v1.0.0 (local)

## Antes de exponer (5 minutos antes)

1. Doble clic en **`INICIAR-PLATAFORMA.bat`**: abre dos ventanas (API y Web) y el navegador en http://localhost:5173.
   No cierres esas dos ventanas durante la exposición.
2. Doble clic en **`PREPARAR-DEMO.bat`**: limpia las reservas y deja a otra clienta (Carla) con las 12:00 y 19:00
   ocupadas. Anota la **fecha sugerida** que muestra (hoy + 3 días).
3. Abre una **ventana de incógnito** (Ctrl + Shift + N) en http://localhost:5173 e inicia sesión como Carla:
   `carla@demo.pe` / `demo12345`. Será el "otro cliente" para los cursos alternos.

## Recorrido (≈ 6 minutos) — CU-01 «Reservar espacio»

| # | Qué haces | Qué se ve | Paso / curso |
|---|---|---|---|
| 1 | Ventana normal → botón **Cliente demo** | Inicio de sesión (CU-02) | — |
| 2 | Elige *Cancha Sintética A* y la fecha sugerida | Grilla P01: 14 franjas con precio, Económico / Estándar / Hora punta, 12:00 y 19:00 «Reservado» | 1–3 · CU-01.1 |
| 3 | (Opcional) pon una fecha pasada, p. ej. 01/01/2020 | Aviso «Revisa la fecha» | 2a |
| 4 | **Reservar** en 18:00 | P02 con el desglose: antelación, ocupación, tipo de hora, factor × tarifa base | 4–5 |
| 5 | **Sin cerrar el modal**, en la ventana de Carla reserva las 09:00 y vuelve | — | — |
| 6 | **Confirmar y pagar** | E02 «El precio de esta franja se actualizó» (precio anterior tachado y el nuevo) | 7a |
| 7 | **Confirmar y pagar** otra vez | P03 Pago con el contador de 10:00 | 7–8 |
| 8 | Titular `CLIENTE DEMO`, vencimiento `12/29`, CVV `123` y tarjeta `4000 0000 0000 0002` → **Pagar** | E03 «El pago fue rechazado: Fondos insuficientes»; la franja sigue reservada | 10a |
| 9 | Tarjeta `4111 1111 1111 1111` → **Reintentar pago** | P04 Comprobante con n.° de operación | 10–12 |
| 10 | **Descargar comprobante (PDF)** | PDF con el desglose de la tarifa | 12 |
| 11 | **Reservar** en 20:00 (deja el modal abierto); en la ventana de Carla reserva las 20:00; vuelve y **Confirmar y pagar** | E01 «Esa franja ya no está disponible», sin cobro y grilla actualizada | 7b |
| 12 | **Reservar** en 21:00 → **Confirmar y pagar** → en la pantalla de pago **Cancelar reserva** | «Reserva cancelada. La franja quedó libre.» | 9a |
| 13 | **Reservar** en 17:00 → **Confirmar y pagar**; doble clic en **`VENCER-PENDIENTES-DEMO.bat`**; vuelve, completa la tarjeta 4111… (titular CLIENTE DEMO, 12/29, 123) y **Pagar** | E04 «Se agotó el tiempo para pagar» | 10b |
| 14 | Menú **Mis reservas** | Estados Confirmada / Cancelada (vencida o por el cliente) / Pendiente con botones **Pagar** y **Cancelar**, y botón PDF | CU-03 |
| 15 | (Opcional) F12 → icono de móvil | Vista adaptable (RNF-05) | — |

**Mensajes clave al mostrarlo**
- El precio cambia por antelación, ocupación y tipo de hora, siempre entre 0.70 y 1.80 de la tarifa base (RN-02).
- El precio cobrado es el aceptado; si cambió, se avisa antes de cobrar (RN-03, principio V).
- Dos clientes no pueden quedarse con la misma franja: lo garantiza el índice único filtrado de SQL Server (RN-04, R1).
- La tarjeta se tokeniza en el navegador; la API nunca la recibe (RN-07).

## Si te preguntan por las pruebas

En una terminal dentro de `backend`:

```bash
npm test            # 15 pruebas unitarias (≈ 5 s)
npm run test:e2e    # 19 pruebas de aceptación contra SQL Server, incluida la de 20 reservas simultáneas (≈ 15 s)
```

## Plan B

Si algo falla en vivo, las capturas de todas las pantallas están en la carpeta **`Capturas SDD`** del curso y en
`docs/evidencias/` de este repositorio.

## Problemas frecuentes

| Síntoma | Solución |
|---|---|
| La ventana de la API se cierra con un error de conexión | SQL Server no está iniciado: Servicios → «SQL Server (MSSQLSERVER)» → Iniciar |
| «EADDRINUSE» en el puerto 3000 o 5173 | Ya hay otra copia abierta: cierra las ventanas «EspaciosCloud - API/Web» y vuelve a iniciar |
| La grilla sale vacía o sin datos de Carla | Ejecuta de nuevo `PREPARAR-DEMO.bat` con la API encendida |
| Al reservar aparece de inmediato «precio actualizado» | Normal si Carla reservó algo en ese momento: confirma de nuevo |
| Cerraste sin querer la ventana de pago | La reserva queda pendiente 10 min: ve a **Mis reservas → Pagar** |
| «Tu sesión expiró» | El token dura 8 h: vuelve a entrar con **Cliente demo** |
