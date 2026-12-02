# Plan técnico: Despliegue público de la demo en Azure

**Entrada**: `spec.md` de esta carpeta

## Arquitectura de despliegue

```text
Visitante ──HTTPS──► Azure Static Web Apps (Free)      frontend/dist  (React + Vite)
              │
              └─────► Azure App Service Linux F1        backend/dist   (NestJS, Node 22)
                              │  TLS (encrypt=true)
                              ▼
                      Azure SQL Database (oferta gratuita, pausa automática al llegar al límite)
```

Es la misma arquitectura en capas de la Elaboración (Figura 16 del informe), reducida a los niveles gratuitos:
sin Front Door ni segunda instancia, porque la demo no necesita alta disponibilidad.

## Decisiones

| # | Decisión | Alternativa descartada |
|---|---|---|
| D1 | Azure SQL Database: se mantiene SQL Server, el índice único filtrado y la transacción `SERIALIZABLE` (principio II). | Migrar a PostgreSQL: cambia tipos e índices y rompe la trazabilidad. |
| D2 | `process.env.TZ = 'America/Lima'` al arrancar la API (FR-014). | Convertir fechas en cada regla: más código y más riesgo. |
| D3 | `@nestjs/throttler` como guard global; se omite cuando `NODE_ENV=test` para no alterar la prueba de concurrencia (FR-016). | Límite en el proxy: el nivel F1 no lo ofrece. |
| D4 | La validación de datos *sandbox* vive en el formulario de pago: el número completo nunca sale del navegador (principio IV), así que solo ahí se puede comprobar (FR-015). | — |
| D5 | Variables nuevas: `DB_ENCRYPT`, `CORS_ORIGIN`; `JWT_SECRET` obligatorio con `NODE_ENV=production` (FR-017). | — |

## Constitution Check

| Principio | Cumple | Nota |
|---|---|---|
| I Trazabilidad | ✅ | No se renombran clases; FR-013 a FR-017 citan su origen. |
| II Integridad | ✅ | Misma base SQL Server (D1). |
| III Pruebas | ✅ | Prueba e2e nueva para FR-013; las 44 existentes siguen en verde. |
| IV Seguridad | ✅ | Secretos solo en la configuración de Azure; la tarjeta sigue tokenizada. |
| V Precio justo | ✅ | Sin cambios en el motor. |
| VI Simplicidad | ✅ | Una sola dependencia nueva (throttler), justificada por HU7. |
| VII Español | ✅ | Aviso y mensajes en español. |
