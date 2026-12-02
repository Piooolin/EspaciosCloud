# Plan técnico: Mapa de sedes con horarios y servicios

## Decisiones

| # | Decisión | Motivo |
|---|---|---|
| D1 | Leaflet 1.9 (sin `react-leaflet`) en un componente `MapaSedes.tsx`. | Librería pequeña (~40 KB gzip) y estable; un solo componente la aísla (principio VI). |
| D2 | Teselas estándar de OpenStreetMap con su atribución, teñidas con CSS (gris en claro, invertidas en oscuro). | Sin clave de API (CARTO ahora la exige); el filtro las hace combinar con la marca y con el tema. |
| D3 | Pines con `L.divIcon` (HTML + CSS de la marca) en lugar de imágenes. | Sin rutas de imágenes que se rompan bajo `/EspaciosCloud/`; mismo estilo lima. |
| D4 | Datos de sedes en `frontend/src/sedes.ts`, enlazados al `id` de cada espacio. | La API no guarda ubicaciones; el backend no cambia (igual que las fotos en 004). |
| D5 | `scrollWheelZoom` desactivado; zoom con botones y con dos dedos en el celular. | FR-031: el mapa no "atrapa" el desplazamiento de la página. |

## Constitution Check

I: no se renombran clases de diseño. II–V: sin cambios en reservas ni precios. VI: una dependencia nueva,
justificada y aislada. VII: textos en español; la lista de sedes repite la información del mapa (accesible sin
mapa) y funciona en 360 px.
