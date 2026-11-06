-- ============================================================
--  T001 · Preparación de la base de datos — EspaciosCloud
--  Ejecutar UNA vez con un usuario administrador de SQL Server (SSMS o sqlcmd -I).
--  Requiere: autenticación mixta y TCP/IP habilitados.
-- ============================================================

-- 1) Bases de datos (las TABLAS se crean solas al arrancar el backend)
IF DB_ID('espacioscloud') IS NULL      CREATE DATABASE espacioscloud;
IF DB_ID('espacioscloud_test') IS NULL CREATE DATABASE espacioscloud_test;   -- pruebas e2e
GO

-- 2) Login dedicado de la aplicación (mínimo privilegio, no se usa 'sa').
--    Cambia la contraseña y cópiala en backend/.env (DB_PASSWORD).
IF NOT EXISTS (SELECT 1 FROM sys.server_principals WHERE name = 'yield_app')
    CREATE LOGIN yield_app WITH PASSWORD = 'CambiaEstaClave#2026', CHECK_POLICY = OFF;
GO

-- 3) Usuario y permisos de dueño sobre cada base
USE espacioscloud;
IF NOT EXISTS (SELECT 1 FROM sys.database_principals WHERE name = 'yield_app') CREATE USER yield_app FOR LOGIN yield_app;
ALTER ROLE db_owner ADD MEMBER yield_app;
GO
USE espacioscloud_test;
IF NOT EXISTS (SELECT 1 FROM sys.database_principals WHERE name = 'yield_app') CREATE USER yield_app FOR LOGIN yield_app;
ALTER ROLE db_owner ADD MEMBER yield_app;
GO
PRINT 'Listo: bases espacioscloud / espacioscloud_test y login yield_app.';
