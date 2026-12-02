# Especificación: Despliegue público de la demo en Azure

**Rama**: `002-despliegue-azure` · **Fase AUP**: Transición · **Origen**: hito PR (Product Release) del plan AUP

## Por qué

La versión 1.0.0 solo corre en una PC local. Para mostrarla como proyecto de portafolio debe quedar publicada en
Internet, abierta a cualquier visitante, **sin costo** y **sin riesgo**: ningún visitante debe poder obtener permisos
de administrador, confundir la demo con un servicio real ni agotar los recursos gratuitos.

## Historias de usuario

### HU5 — Visitante prueba la demo en línea (P1)
Un reclutador abre el enlace público, entra con el botón **Cliente demo** y completa una reserva con los datos de
prueba, igual que en local.

- **E1**: Dado el enlace público, cuando se abre, entonces carga la pantalla de inicio por HTTPS.
- **E2**: Dada la Cancha A, la grilla de la API pública muestra la hora pico (18–21) según la hora de Lima, no la
  del servidor.

### HU6 — La demo se identifica como simulada (P1)
- **E1**: En todas las pantallas se ve el aviso «Demo de portafolio: los pagos son simulados, no se cobra nada».
- **E2**: Si el visitante escribe una tarjeta o un celular que no son de prueba, el pago no se envía y se le indican
  los datos de prueba.

### HU7 — Nadie obtiene privilegios ni abusa de la demo (P1)
- **E1**: Un registro que envía `rol: "admin"` crea una cuenta de **cliente**.
- **E2**: Más de 10 intentos por minuto de registro o inicio de sesión desde una misma IP reciben `429`.
- **E3**: En producción, la API no arranca sin `JWT_SECRET`.

## Requisitos

- **FR-013** El registro siempre crea cuentas con rol cliente (RN-08: solo el administrador sembrado ve todas las
  reservas).
- **FR-014** Las reglas de tiempo (antelación, hora pico/valle, plazo de pago) usan la zona `America/Lima`.
- **FR-015** El formulario de pago solo acepta los datos del modo *sandbox*.
- **FR-016** Límite de peticiones por IP: 100/min en general y 10/min en autenticación.
- **FR-017** La configuración de nube (cifrado de la conexión, origen permitido de CORS, secretos) se lee de
  variables de entorno; ningún secreto va al repositorio.

## Criterios de éxito

- **SC-006** La demo pública completa el CU-01 de punta a punta con la tarjeta 4111 1111 1111 1111.
- **SC-007** Costo mensual US$ 0 (niveles gratuitos de Azure for Students) con alerta de presupuesto a US$ 5.
- **SC-008** Las 44 pruebas existentes siguen en verde y el CI de GitHub pasa.

## Fuera de alcance

Pasarela de pago real, dominio propio, limpieza automática de las reservas de la demo.
