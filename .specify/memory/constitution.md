# Constitución del proyecto EspaciosCloud

<!--
Informe de sincronización
Versión: 1.0.0 → 1.1.0 (se añade el principio VII y la sección de flujo de trabajo)
Plantillas revisadas: ✅ plan-template.md (Constitution Check) · ✅ spec-template.md · ✅ tasks-template.md
-->

## Principios fundamentales

### I. Trazabilidad con el diseño (NO NEGOCIABLE)
Toda funcionalidad nace de un caso de uso documentado en AUP/ICONIX. Cada requisito de `spec.md` cita su
requerimiento de origen (RF/RN), cada tarea de `tasks.md` cita su historia de usuario y cada clase de código conserva
el nombre de su clase de diseño (ReservaController, GestorReserva, MotorPrecios, PasarelaPagoAdapter…).
**Razón:** el curso evalúa la continuidad entre análisis, diseño y código; un nombre distinto rompe la matriz de
trazabilidad.

### II. Integridad transaccional
Ninguna franja horaria puede tener dos reservas activas (pendiente o confirmada). La regla se garantiza en la base de
datos con un índice único filtrado y la operación de reserva se ejecuta en una transacción `SERIALIZABLE`; el código
no confía solo en una verificación previa ("leer y luego escribir").
**Razón:** es el riesgo técnico R1 de la fase de Inicio (doble reserva).

### III. Pruebas primero en la lógica crítica
El motor de precios, las transiciones de estado de la Reserva y la concurrencia se cubren con pruebas automáticas
escritas antes o junto con el código. Cada escenario de aceptación de `spec.md` tiene al menos una prueba e2e.
Ninguna tarea se marca como completa con pruebas en rojo.

### IV. Seguridad de pagos y datos
Los datos de tarjeta nunca llegan al servidor ni a los logs: la pasarela los tokeniza. La API solo recibe un token y
guarda la referencia de la operación. Contraseñas con hash bcrypt, sesiones con JWT y secretos fuera del repositorio.

### V. Precio justo y explicable
El precio cobrado es el mismo que el cliente aceptó. Si la tarifa cambia entre la grilla y la confirmación, el sistema
lo informa con el desglose y pide una nueva confirmación. El factor dinámico siempre queda acotado entre 0.70 y 1.80.

### VI. Arquitectura en capas y simplicidad
Presentación (React) → Controlador (NestJS) → Servicios de aplicación → Dominio → Repositorios (TypeORM) → SQL Server.
Las integraciones externas se aíslan detrás de una interfaz (adaptador). No se agregan capas, librerías ni patrones que
la especificación no necesite (YAGNI).

### VII. Experiencia en español y accesible
Textos, mensajes y documentación en español. La reserva se completa en cuatro pasos; los estados se indican con color
**y** texto; la interfaz funciona desde 360 px de ancho.

## Restricciones técnicas

- Backend NestJS 11 + TypeORM sobre SQL Server 2022 (local) o PostgreSQL (demo pública en Neon, `DB_TYPE`);
  frontend React 18 + Vite. Las reglas del principio II se cumplen y prueban en ambos motores.
- Respuesta de disponibilidad (con cálculo de tarifas) ≤ 3 s.
- Plazo de pago de una reserva pendiente: 10 minutos.
- Pasarela de pago: en desarrollo y pruebas se usa el modo *sandbox* con tarjetas de prueba; nunca credenciales reales.

## Flujo de desarrollo

1. `spec.md` aprobado (sin marcas `[NEEDS CLARIFICATION]`) → 2. `plan.md` con *Constitution Check* en verde →
3. `tasks.md` → 4. implementación por historia de usuario, en orden de prioridad → 5. pruebas en verde →
6. revisión y fusión a `main`. Cada historia de usuario debe poder probarse y demostrarse por sí sola.

## Gobernanza

Esta constitución prevalece sobre cualquier otra práctica del repositorio. Una enmienda requiere: propuesta escrita,
aprobación del equipo, incremento de versión (semántico) y revisión de las plantillas afectadas. Toda revisión de código
verifica el cumplimiento de los principios I a VII.

**Versión**: 1.2.0 | **Ratificada**: 2026-11-05 | **Última enmienda**: 2026-12-01 (PostgreSQL para la demo pública, specs/003)
