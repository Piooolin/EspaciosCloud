# Especificación: Interfaz pública y amigable

**Rama**: `004-interfaz-publica` · **Fase AUP**: Transición · **Caso de uso**: CU-01 Reservar espacio (sin cambios)

## Por qué

La demo pública se abre con un formulario de inicio de sesión y una grilla con lenguaje técnico. Un visitante
(reclutador, cliente de una cancha) no sabe qué ofrece la plataforma antes de crear una cuenta. Se rediseña la
interfaz con estilo de tienda deportiva: fotos, tipografía condensada, colores negro, blanco y lima, y textos simples.

## Historias de usuario

- **HU8 (P1)** Como visitante quiero ver las canchas, sus fotos y precios sin iniciar sesión, para decidir si reservo.
- **HU9 (P1)** Como cliente quiero elegir día y hora agrupados por momento del día y ver claramente cuál es más
  barata, para reservar en pocos toques también desde el celular.
- **HU10 (P2)** Como administrador quiero que la consola mantenga sus indicadores técnicos con el mismo estilo de la
  marca, para que la plataforma se vea como un solo producto.

## Requisitos

- **FR-022** La portada es pública: muestra las canchas (foto, tipo, capacidad, precio "desde"), cómo funciona la
  reserva y cómo se forma el precio en lenguaje simple.
- **FR-023** El inicio de sesión se pide solo al confirmar una reserva o al abrir "Mis reservas", en una ventana
  sobre la página; incluye las cuentas de ejemplo.
- **FR-024** La página de la cancha muestra los próximos 7 días como fichas y las horas agrupadas en Mañana, Tarde y
  Noche, con etiquetas "Mejor precio" y "Más demanda" (color **y** texto).
- **FR-025** El desglose del precio sigue disponible ("¿Por qué este precio?"), y el flujo de CU-01 (confirmar,
  tarifa actualizada, franja tomada, pago en 10 minutos, comprobante) no cambia.
- **FR-026** Tema claro por defecto y oscuro opcional; la consola del administrador usa los mismos colores y
  tipografía.
- **FR-027** Las fotos son de uso libre (Unsplash) y se acreditan en el README.

## Fuera de alcance

API, base de datos y reglas de negocio (el backend no cambia).

## Criterios de éxito

- **SC-011** Un visitante ve canchas y precios en la primera pantalla sin crear cuenta.
- **SC-012** El flujo completo (elegir hora → iniciar sesión → pagar → comprobante) funciona en 360 px y en
  escritorio, en tema claro y oscuro.
- **SC-013** `npm run build` sin errores y las 45 pruebas del backend siguen en verde (sin cambios en el backend).
