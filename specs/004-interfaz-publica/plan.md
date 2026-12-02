# Plan técnico: Interfaz pública y amigable

## Decisiones

| # | Decisión | Motivo |
|---|---|---|
| D1 | Sin librerías nuevas: React 18 + CSS propio. La navegación entre portada, cancha y mis reservas es estado de `App.tsx`. | Principio VI (YAGNI); GitHub Pages no necesita configurar rutas. |
| D2 | Tokens de diseño en `styles.css`: negro `#0b0b0c`, blanco, lima `#c6f432` como acento; Barlow Condensed (títulos) + Inter (texto). | Estilo deportivo pedido; contraste AA (el lima solo va sobre negro o como fondo con texto negro). |
| D3 | Fotos en `frontend/public/img/` (WebP/JPEG ≤ 250 KB) servidas con `import.meta.env.BASE_URL`. | Funciona en local y bajo `/EspaciosCloud/`. |
| D4 | La foto de cada cancha se elige por su tipo (fútbol, vóley, pádel…) con una de respaldo. | La API no guarda imágenes; el backend no cambia. |
| D5 | `Login.tsx` pasa a ser contenido de `Modal`; tras entrar se retoma la acción pendiente (confirmar la hora elegida). | FR-023. |
| D6 | `Reservar.tsx` conserva su nombre y su lógica (PantallaDisponibilidad/Confirmación); solo cambia la presentación. | Principio I (trazabilidad ICONIX). |

## Constitution Check

I: se mantienen `Reservar.tsx`, `Pago.tsx`, `Comprobante.tsx`. II–V: el backend no cambia; el precio aceptado
y el desglose se conservan. VI: sin dependencias nuevas. VII: textos en español, estados con color y texto, 360 px.
