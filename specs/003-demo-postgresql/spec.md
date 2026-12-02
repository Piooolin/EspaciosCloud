# Especificación: Demo pública sobre PostgreSQL (Neon) y web en GitHub Pages

**Rama**: `003-demo-postgresql` · **Fase AUP**: Transición · **Enmienda de**: `specs/002-despliegue-azure`

## Por qué

Al desplegar (002) se encontró que la suscripción Azure for Students:
- solo permite cinco regiones (Chile Central, Brasil Sur, Oeste y Centro-Norte de EE. UU., Canadá Central);
- no acepta servidores de Azure SQL nuevos en ninguna de ellas salvo Chile Central, donde no existe la base gratuita;
- no puede crear Static Web Apps (ese servicio no existe en esas regiones).

Para mantener el costo en US$ 0 (SC-007) la demo pública usa **PostgreSQL en Neon** (gratuito, sin vencimiento) y
la web se publica en **GitHub Pages**. SQL Server sigue siendo el motor local, como en el informe.

## Requisitos

- **FR-018** La API funciona con SQL Server o PostgreSQL sin cambiar el dominio; el motor se elige con `DB_TYPE`.
- **FR-019** Las garantías del principio II se mantienen en ambos motores: índice único parcial/filtrado sobre
  reservas activas y transacción `SERIALIZABLE`; los conflictos de concurrencia de cada motor se traducen a
  `FRANJA_TOMADA`.
- **FR-020** La web se publica sola en GitHub Pages en cada push a `main`.
- **FR-021** Si la API gratuita está dormida, la web la despierta al abrirse y avisa al visitante mientras tanto.

## Criterios de éxito

- **SC-009** La suite e2e completa (30 pruebas, incluida la de 20 reservas simultáneas) pasa en SQL Server 2022 y
  en PostgreSQL, en local y en el CI.
- **SC-010** Demo pública operativa: web en GitHub Pages, API en Azure App Service F1 (Brasil Sur), base en Neon
  (São Paulo).
