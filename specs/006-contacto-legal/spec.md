# Especificación: Contacto, redes y textos legales

**Rama**: `006-contacto-legal` · **Fase AUP**: Transición · **Continúa**: `specs/005-mapa-sedes`

## Por qué

Un sitio público que pide nombre y correo debe decir quién es el responsable de esos datos y cómo se usan, y el
visitante espera encontrar un correo, un teléfono y las redes del negocio. Hoy el pie solo dice que es una demo.

## Historias de usuario

- **HU13 (P1)** Como visitante quiero leer la política de privacidad, los términos y el libro de reclamaciones, para
  saber qué pasa con mis datos y con mi reserva antes de registrarme.
- **HU14 (P2)** Como visitante quiero ver el correo, el teléfono, el WhatsApp, el horario de atención y las redes del
  negocio, para resolver dudas antes de reservar.

## Requisitos

- **FR-033** Una página "Legal" con tres pestañas: Política de privacidad, Términos y condiciones y Libro de
  reclamaciones; cada documento tiene índice y fecha de última actualización.
- **FR-034** La política de privacidad describe los datos que se piden (nombre, correo), su finalidad, el plazo de
  conservación, el uso de almacenamiento local del navegador y cómo ejercer los derechos de acceso, rectificación,
  cancelación y oposición (Ley 29733). Aclara que los datos de tarjeta nunca llegan al servidor (principio IV).
- **FR-035** Los términos explican el plazo de pago de 10 minutos, el precio dinámico acotado entre 0.70 y 1.80
  (principio V), cancelaciones, puntualidad y uso de la cancha.
- **FR-036** El libro de reclamaciones es informativo (Ley 29571): datos del proveedor, diferencia entre reclamo y
  queja, plazo de respuesta de 15 días hábiles y correo de contacto. No tiene formulario (la API no cambia).
- **FR-037** El pie de página muestra marca, contacto, enlaces legales y redes; la portada tiene una sección
  "¿Hablamos?" con correo, WhatsApp, teléfono, horario y redes.
- **FR-038** Todos los datos del negocio son ficticios y se indica en pantalla. Correo, teléfono, WhatsApp y redes no
  enlazan a servicios reales: al pulsarlos se muestra el aviso "Cuenta ficticia de demostración". El correo usa el
  dominio reservado `.example`.

## Clarificaciones

- Responsable ficticio: EspaciosCloud S.A.C., RUC 20999999991, Calle Los Arqueros 245, Santiago de Surco (Sede A).
- Correos `hola@`, `reservas@`, `privacidad@` y `reclamos@espacioscloud.example`; teléfono (01) 555-0100; WhatsApp
  +51 900 000 123; atención de lunes a domingo, 8:00 – 22:00.
- Redes: Instagram @espacioscloud.pe, Facebook /EspaciosCloud, TikTok @espacioscloud, YouTube @EspaciosCloud.

## Criterios de éxito

- **SC-016** La página Legal y la sección de contacto se leen bien en escritorio y en 360 px, en ambos temas; cada
  enlace legal del pie abre la pestaña correcta.
- **SC-017** Build sin errores; CI en verde (backend sin cambios).
