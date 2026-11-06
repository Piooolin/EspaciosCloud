-- ============================================================
--  Preparación de la base de datos — Plataforma de Yield Management
--  Ejecutar UNA vez en el nuevo equipo (SSMS o sqlcmd) con un
--  usuario administrador de SQL Server.
--  Requiere: SQL Server con autenticación mixta y TCP/IP habilitados.
-- ============================================================

-- 1) Base de datos (las TABLAS se crean solas al arrancar el backend)
IF DB_ID('yield_management') IS NULL
    CREATE DATABASE yield_management;
GO

-- 2) Login dedicado de la aplicación (mínimo privilegio, no se usa 'sa')
IF NOT EXISTS (SELECT 1 FROM sys.server_principals WHERE name = 'yield_app')
    CREATE LOGIN yield_app WITH PASSWORD = 'Yield#2026', CHECK_POLICY = OFF;
GO

-- 3) Usuario de la base + permisos de dueño sobre ESA base
USE yield_management;
GO
IF NOT EXISTS (SELECT 1 FROM sys.database_principals WHERE name = 'yield_app')
    CREATE USER yield_app FOR LOGIN yield_app;
GO
ALTER ROLE db_owner ADD MEMBER yield_app;
GO

PRINT 'Listo: base "yield_management" y login "yield_app" creados.';
PRINT 'Las tablas y los datos de ejemplo se generan al iniciar el backend.';
GO
