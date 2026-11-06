# Ejecutar el proyecto en otro equipo

Guía paso a paso para correr la Plataforma de Yield Management en una computadora nueva.

## 1. Qué instalar en el equipo nuevo

| Programa | Para qué | Descarga |
|---|---|---|
| **Node.js 18 o superior** | Ejecutar backend y frontend | https://nodejs.org (versión LTS) |
| **SQL Server 2022 Express** | Base de datos | https://www.microsoft.com/sql-server/sql-server-downloads |
| **SQL Server Management Studio (SSMS)** | Administrar la base (opcional) | https://aka.ms/ssmsfullsetup |
| **Navegador** (Chrome / Edge) | Abrir la app | — |

> Verifica Node con `node -v` (debe mostrar v18, v20 o v22).

## 2. Copiar el proyecto

Copia la carpeta `solucion-yield-management` al equipo nuevo (USB, nube o GitHub).
**Puedes borrar las carpetas `node_modules` y `dist` antes de copiar** (se regeneran con
`npm install`); así el copiado es mucho más liviano.

## 3. Preparar SQL Server (la parte clave)

Al instalar SQL Server Express:

1. **Autenticación mixta:** elige *"SQL Server and Windows Authentication mode"*
   (o cámbialo luego en SSMS → clic derecho en el servidor → Propiedades → Seguridad).
2. **Habilitar TCP/IP** (el backend solo conecta por TCP). En *SQL Server Configuration
   Manager* → *SQL Server Network Configuration* → *Protocols for SQLEXPRESS* →
   clic derecho en **TCP/IP** → **Enable** → reinicia el servicio de SQL Server.
   - Si es una instancia nombrada (ej. `SQLEXPRESS`), inicia además el servicio
     **SQL Server Browser**.
3. **Crear la base y el login:** abre `setup-bd.sql` en SSMS y ejecútalo (botón *Execute*),
   o por consola:
   ```
   sqlcmd -S localhost -E -i setup-bd.sql
   ```

## 4. Configurar la conexión (`backend/.env`)

Copia `backend/.env.example` como `backend/.env` y ajústalo. Ejemplo para instancia
nombrada SQLEXPRESS:
```env
DB_HOST=localhost
DB_INSTANCE=SQLEXPRESS
DB_PORT=1433
DB_USER=yield_app
DB_PASSWORD="Yield#2026"
DB_NAME=yield_management
JWT_SECRET=cualquier-cadena-larga-y-secreta
```
> La contraseña va **entre comillas** porque tiene `#` (en .env el `#` inicia un comentario).
> Si usas la instancia por defecto (`MSSQLSERVER`) o Docker, deja `DB_INSTANCE=` vacío.

## 5. Instalar dependencias y ejecutar

Dos terminales:

**Terminal 1 — Backend**
```
cd solucion-yield-management/backend
npm install
npm run start
```
Debe mostrar: `API disponible en http://localhost:3000/api`

**Terminal 2 — Frontend**
```
cd solucion-yield-management/frontend
npm install
npm run dev
```
Abre **http://localhost:5173**

Las tablas y las cuentas de ejemplo (`admin@yield.pe` / `admin1234` y
`diego@cliente.pe` / `cliente1234`) se crean automáticamente la primera vez.

## Alternativa más fácil: SQL Server con Docker

Si el equipo tiene **Docker Desktop**, evitas configurar TCP/IP y autenticación a mano:
```
docker run -e "ACCEPT_EULA=Y" -e "MSSQL_SA_PASSWORD=Yield#2026" -p 1433:1433 -d --name sqlserver mcr.microsoft.com/mssql/server:2022-latest
```
Luego ejecuta `setup-bd.sql` contra ese contenedor y en `.env` deja `DB_INSTANCE=` vacío
con `DB_PORT=1433`.

## ¿Quieres conservar los datos actuales?

Las tablas se recrean vacías en el equipo nuevo. Si quieres llevar también las reservas y
usuarios ya registrados, en SSMS haz **Backup** de `yield_management` (genera un `.bak`),
cópialo y haz **Restore** en el equipo nuevo (antes de ejecutar `setup-bd.sql`).
