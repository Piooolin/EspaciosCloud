# Especificación: Mapa de sedes con horarios y servicios

**Rama**: `005-mapa-sedes` · **Fase AUP**: Transición · **Continúa**: `specs/004-interfaz-publica`

## Por qué

El visitante ve precios y horarios, pero no sabe dónde quedan las canchas ni qué servicios tienen. Antes de
reservar necesita saber si le queda cerca y si hay estacionamiento o vestuarios.

## Historias de usuario

- **HU11 (P1)** Como visitante quiero ver en un mapa dónde está cada cancha, para elegir la que me queda más cerca.
- **HU12 (P2)** Como cliente quiero ver la dirección, el horario de atención y los servicios de la sede de la cancha
  que estoy reservando, para llegar sin problemas.

## Requisitos

- **FR-028** La portada tiene una sección "Encuéntranos" con un mapa real (calles de Lima) y un pin por sede; al
  elegir una sede en la lista el mapa se centra en ella.
- **FR-029** Cada sede muestra nombre, distrito, dirección, horario de atención, servicios y un enlace "Cómo llegar".
- **FR-030** La página de cada cancha muestra un mapa pequeño con su sede y la misma información.
- **FR-031** El mapa sigue el tema claro/oscuro y no captura la rueda del ratón (la página sigue desplazándose).
- **FR-032** Las sedes y direcciones son ficticias (demo de portafolio) y se indica en pantalla.

## Clarificaciones

- Tres sedes, una por cancha, en distritos distintos de Lima. El horario de atención coincide con el de reservas
  (8:00 – 22:00, todos los días).
- La información de sedes vive en el frontend; la API no cambia.

## Criterios de éxito

- **SC-014** El mapa carga en escritorio y en 360 px, en ambos temas, y sus datos coinciden con la lista.
- **SC-015** Build sin errores; CI en verde (backend sin cambios).
