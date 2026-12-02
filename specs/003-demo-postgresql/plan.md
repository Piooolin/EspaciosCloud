# Plan técnico: Demo pública sobre PostgreSQL (Neon) y web en GitHub Pages

## Arquitectura de la demo pública

```text
Visitante ──HTTPS──► GitHub Pages                     frontend/dist (React + Vite)
              │
              └─────► Azure App Service F1 (Brasil Sur)  API NestJS (Node 22)
                              │  TLS
                              ▼
                      Neon PostgreSQL (AWS São Paulo)    base espacioscloud
```

## Decisiones

| # | Decisión | Motivo |
|---|---|---|
| D1 | `src/comun/base-datos.ts` concentra lo que cambia entre motores: tipos de columna (`datetime2`/`timestamp`, `nvarchar`/`varchar`) y códigos de error (2627/2601/1205 frente a 23505/40001/40P01). | Principio VI: el dominio y los servicios no saben qué motor hay debajo. |
| D2 | `liberarReservasVencidas` usa `Repository.update` con `LessThan` en lugar de SQL escrito a mano. | En PostgreSQL los nombres en camelCase requieren comillas; TypeORM las pone. |
| D3 | El CI corre la suite e2e contra SQL Server 2022 y contra PostgreSQL 16. | SC-009. |
| D4 | GitHub Pages con `--base=/EspaciosCloud/` y `VITE_API_URL` apuntando a la API de Azure; CORS de la API limitado a `https://piooolin.github.io`. | Static Web Apps no está disponible en las regiones permitidas. |

## Constitution Check

Principio II se cumple en ambos motores (prueba e2e de 20 reservas simultáneas en verde). La restricción técnica de
la constitución se enmienda a la versión 1.2.0 para admitir PostgreSQL en la demo pública.
