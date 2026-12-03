# Plan técnico: Contacto, redes y textos legales

## Decisiones

| # | Decisión | Motivo |
|---|---|---|
| D1 | Datos del negocio en `frontend/src/negocio.ts` (razón social, contacto, redes). | Una sola fuente para el pie, la portada y los textos legales; la API no cambia. |
| D2 | Nueva vista `'legal'` en el estado de navegación de `App.tsx` con la pestaña elegida (`privacidad`, `terminos`, `reclamaciones`). | El proyecto no usa router (YAGNI); se sigue el mismo patrón de vistas. |
| D3 | Textos legales como componentes en `frontend/src/Legal.tsx`, con índice de anclas por documento. | Textos largos se leen mejor en página propia que en un modal (clarificación del usuario). |
| D4 | Contactos y redes como botones que muestran un aviso (toast), no como enlaces. | FR-038: datos inventados; un enlace real podría llevar a cuentas o números de terceros. |
| D5 | Íconos de redes dibujados como SVG simples propios en `icons.tsx`. | Sin dependencias nuevas (principio VI). |

## Constitution Check

I: no se renombran clases de diseño. II–V: sin cambios en reservas ni precios; los textos repiten las reglas ya
vigentes (10 minutos, factor 0.70–1.80, tarjeta tokenizada). VI: sin dependencias nuevas. VII: textos en español,
funciona en 360 px.
