# Plataforma de Yield Management — Prototipo (Avance)

Prototipo funcional de la **Solución del Caso**: plataforma web de reserva de espacios
(canchas sintéticas, coworking, salas de ensayo) con un **motor de precios dinámicos**
que ajusta la tarifa en tiempo real según la **antelación**, la **ocupación** y el
**tipo de hora** (valle / pico).

- **Frontend:** React + Vite (`frontend/`)
- **Backend:** NestJS + Node.js (`backend/`)
- **Base de datos:** **SQL Server** vía TypeORM (entidades, transacciones ACID y
  restricción de unicidad). Configuración de conexión en `backend/.env` — ver la
  sección 5. Las tablas y los datos de ejemplo se crean automáticamente al arrancar.

---

## 1. Herramientas necesarias

| Herramienta | Para qué | Obligatorio |
|---|---|---|
| **Node.js 18 o superior** (incluye npm) | Ejecutar backend y frontend | ✅ Sí |
| **Visual Studio Code** | Editar el código | ✅ Recomendado |
| **Navegador** (Chrome / Edge) | Abrir la plataforma | ✅ Sí |
| **Git** | Control de versiones | ⬜ Opcional |
| **Postman** | Probar la API directamente | ⬜ Opcional |
| **SQL Server 2022 Express + SSMS**, o **Docker Desktop** | Persistencia real (versión del informe) | ⬜ Opcional |

> Verifica Node:  `node -v`  (debe mostrar v18, v20 o v22).

---

## 2. Pasos para ejecutarlo

> **Antes de arrancar el backend** necesitas SQL Server corriendo y el archivo
> `backend/.env` configurado: completa primero la **sección 5**. El backend no inicia
> si no puede conectarse a la base de datos.

Necesitas **dos terminales** abiertas.

### Terminal 1 — Backend (API)
```bash
cd backend
npm install      # solo la primera vez
npm run start
```
Debe mostrar: `API disponible en http://localhost:3000/api`

### Terminal 2 — Frontend (interfaz)
```bash
cd frontend
npm install      # solo la primera vez
npm run dev
```
Abre el navegador en **http://localhost:5173**

### Probar
1. Elige un espacio y una fecha.
2. Observa cómo cambia el precio por hora (verde = valle, azul = normal, naranja = pico).
3. Escribe tu nombre y pulsa **Reservar** en una franja.
4. Verás la confirmación y cómo, al subir la ocupación, **los precios se reajustan**.
5. Intenta reservar la misma franja otra vez → el sistema la **rechaza** (control de concurrencia).
6. **Toma una captura de pantalla** para incluirla como evidencia en el informe.

---

## 3. Endpoints de la API

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/auth/registro` | Crea una cuenta `{ nombre, email, password }` → `{ token, usuario }` |
| POST | `/api/auth/login` | Valida credenciales `{ email, password }` → `{ token, usuario }` |
| GET | `/api/auth/perfil` | Datos del usuario autenticado (requiere `Authorization: Bearer <token>`) |
| GET | `/api/espacios` | Lista los espacios disponibles |
| GET | `/api/espacios/:id/disponibilidad?fecha=YYYY-MM-DD` | Tarifario del día con precios y disponibilidad |
| POST | `/api/reservas` | Crea una reserva a nombre del usuario del token `{ espacioId, fecha, hora, cliente }` 🔒 |
| GET | `/api/reservas/mias` | Reservas **solo del usuario autenticado** 🔒 |
| PATCH | `/api/reservas/:id/cancelar` | Cancela una reserva (solo su dueño) 🔒 |
| GET | `/api/reservas` | Lista general de reservas (administración) |

> 🔒 = requiere `Authorization: Bearer <token>`. Cada reserva guarda el `usuarioId`, por
> eso cada cuenta ve únicamente sus propias reservas. La cancelación es un *borrado lógico*
> (`estado = 'cancelada'`) y, gracias al **índice único filtrado**, la franja cancelada
> vuelve a quedar disponible para reservarse.

### Cuentas de usuario (autenticación real)

El registro y el inicio de sesión usan cuentas **persistidas en la tabla `usuarios`** de
SQL Server. Las contraseñas se guardan **hasheadas con bcrypt** (nunca en texto plano) y la
sesión se mantiene con un **token JWT**. La lógica vive en `backend/src/auth/`.

Se siembran **dos cuentas de ejemplo** la primera vez que arranca el backend:

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | `admin@yield.pe` | `admin1234` |
| Cliente | `diego@cliente.pe` | `cliente1234` |

Desde la pantalla de inicio puedes **crear una cuenta nueva** (pestaña *Crear cuenta*) y
verla aparecer en la tabla `usuarios` con `SELECT * FROM usuarios;`.

---

## 4. ¿Dónde está el motor de precios?

`backend/src/espacios/yield-pricing.service.ts`

Contiene las **constantes** (reglas de negocio), **variables**, **arreglos**
(horas pico/valle), **condicionales**, **bucles** y **funciones** que calculan la tarifa.
Reglas resumidas:

- Más **antelación** → precio más bajo (hasta −20 %).
- Más **ocupación** → precio más alto (hasta +50 %).
- Hora **valle** → −15 %  |  hora **pico** → +25 %.
- La tarifa nunca baja del 70 % ni sube por encima del 180 % de la base.

---

## 5. Conectar a SQL Server (persistencia real — versión del informe)

El backend ya está integrado con **SQL Server** mediante TypeORM. Las entidades, la
conexión, la siembra de datos y el control de concurrencia ACID están implementados;
solo necesitas una instancia de SQL Server corriendo y el archivo `.env` configurado.

### Paso 1 — Tener SQL Server con autenticación mixta
1. Instala **SQL Server 2022** (Express o Developer) y **SQL Server Management Studio (SSMS)**.
2. **Habilita la autenticación mixta** (*SQL Server and Windows Authentication mode*).
   El backend se conecta con usuario y contraseña SQL, no con Windows.

### Paso 2 — Habilitar TCP/IP (¡imprescindible!)
El driver de TypeORM (`tedious`/`mssql`) **solo conecta por TCP**. Por defecto SQL Server
suele tener TCP/IP deshabilitado. Habilítalo de una de estas formas:

- **GUI:** *SQL Server Configuration Manager* → *SQL Server Network Configuration* →
  *Protocols for MSSQLSERVER* → clic derecho en **TCP/IP** → **Enable** → reinicia el servicio.
- **PowerShell (como Administrador)** — para la instancia por defecto (SQL Server 2022):
  ```powershell
  $tcp = 'HKLM:\SOFTWARE\Microsoft\Microsoft SQL Server\MSSQL16.MSSQLSERVER\MSSQLServer\SuperSocketNetLib\Tcp'
  Set-ItemProperty -Path $tcp -Name Enabled -Value 1
  Set-ItemProperty -Path "$tcp\IPAll" -Name TcpPort -Value '1433'
  Set-ItemProperty -Path "$tcp\IPAll" -Name TcpDynamicPorts -Value ''
  Restart-Service -Name MSSQLSERVER -Force
  ```
  > Si usas una **instancia nombrada** (p. ej. `SQLEXPRESS`), la clave es
  > `MSSQL16.SQLEXPRESS` e inicia además el servicio **SQL Server Browser**.

### Paso 3 — Crear la base de datos y el login de la app
En SSMS (o `sqlcmd`) ejecuta:
```sql
CREATE DATABASE yield_management;
GO
CREATE LOGIN yield_app WITH PASSWORD = 'Yield#2026', CHECK_POLICY = OFF;
GO
USE yield_management;
CREATE USER yield_app FOR LOGIN yield_app;
ALTER ROLE db_owner ADD MEMBER yield_app;
GO
```
> Usamos un **login dedicado de mínimo privilegio** (`yield_app`, dueño solo de esta base)
> en lugar de `sa`. Las **tablas** (`espacios`, `reservas`) se crean **solas** al arrancar
> el backend (`synchronize: true`) y los 3 espacios se **siembran automáticamente**.

### Paso 4 — Configurar el archivo `.env`
```bash
cd backend
copy .env.example .env   # (en Mac/Linux: cp .env.example .env)
```
Edita `backend/.env` (instancia por defecto, como en esta instalación):
```env
DB_HOST=localhost
DB_INSTANCE=               # vacío = instancia por defecto (usa DB_PORT). Pon SQLEXPRESS si es nombrada
DB_PORT=1433
DB_USER=yield_app
DB_PASSWORD="Yield#2026"   # entre comillas: el '#' inicia comentario en archivos .env
DB_NAME=yield_management
```

### Paso 5 — Instalar dependencias y arrancar
```bash
cd backend
npm install        # instala TypeORM, el driver mssql y @nestjs/config
npm run start
```
Si la conexión es correcta verás en consola el log de TypeORM creando las tablas y
luego `API disponible en http://localhost:3000/api`.

> **Dónde vive la persistencia y el ACID:**
> - `src/espacios/modelos.ts` → entidades `@Entity` (tablas `espacios` y `reservas`).
> - `src/app.module.ts` → conexión `TypeOrmModule` a SQL Server vía `.env`.
> - `src/espacios/espacios.service.ts` → repositorios + **transacción `SERIALIZABLE`**.
>   La restricción **`UNIQUE (espacioId, fecha, hora)`** de SQL Server impide la
>   doble reserva: el segundo INSERT simultáneo falla y se devuelve **HTTP 409**.
>   La lógica del motor de precios **no cambió**.

### (Alternativa) SQL Server con Docker
Si prefieres Docker en vez de Express, levanta el contenedor y en `.env` deja
`DB_INSTANCE` **vacío** usando el puerto 1433:
```bash
docker run -e "ACCEPT_EULA=Y" -e "MSSQL_SA_PASSWORD=Yield#2026" -p 1433:1433 -d --name sqlserver mcr.microsoft.com/mssql/server:2022-latest
```

---

## 6. Estructura del proyecto

```
solucion-yield-management/
├─ backend/                 # API NestJS
│  └─ src/
│     ├─ main.ts            # arranque + CORS
│     ├─ app.module.ts
│     └─ espacios/
│        ├─ yield-pricing.service.ts   # MOTOR DE PRECIOS
│        ├─ espacios.service.ts        # lógica de reservas + concurrencia
│        ├─ espacios.controller.ts     # endpoints REST
│        ├─ espacios.module.ts
│        └─ modelos.ts                 # modelos de datos
└─ frontend/                # interfaz React + Vite
   └─ src/
      ├─ App.tsx            # pantalla de reservas
      ├─ api.ts             # llamadas a la API
      └─ styles.css
```
