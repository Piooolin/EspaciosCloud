@echo off
chcp 65001 >nul
title EspaciosCloud - Iniciar plataforma
cd /d "%~dp0"

echo ==========================================================
echo   EspaciosCloud - plataforma local (API + Web)
echo ==========================================================

if not exist "backend\.env" (
  echo [ERROR] Falta backend\.env. Copia backend\.env.example y completa DB_PASSWORD.
  pause & exit /b 1
)

sc query MSSQLSERVER | find "RUNNING" >nul
if errorlevel 1 (
  echo [ERROR] SQL Server ^(MSSQLSERVER^) no esta en ejecucion. Inicialo desde "Servicios".
  pause & exit /b 1
)

if not exist "backend\node_modules" ( echo Instalando dependencias del backend... & call npm --prefix backend install )
if not exist "frontend\node_modules" ( echo Instalando dependencias del frontend... & call npm --prefix frontend install )

echo Compilando la API...
call npm --prefix backend run build >nul
if errorlevel 1 ( echo [ERROR] No compilo el backend. & pause & exit /b 1 )

echo Iniciando la API en http://localhost:3000/api ...
start "EspaciosCloud - API (no cerrar)" cmd /k "cd /d "%~dp0backend" && npm run start:prod"

echo Iniciando la web en http://localhost:5173 ...
start "EspaciosCloud - Web (no cerrar)" cmd /k "cd /d "%~dp0frontend" && npm run dev"

echo Esperando a que la API responda...
:esperar
timeout /t 2 >nul
powershell -NoProfile -Command "try { Invoke-WebRequest -UseBasicParsing http://localhost:3000/api/espacios -TimeoutSec 2 | Out-Null; exit 0 } catch { exit 1 }"
if errorlevel 1 goto esperar

start "" http://localhost:5173
echo.
echo Listo. Plataforma abierta en el navegador.
echo Para cargar datos de demostracion ejecuta PREPARAR-DEMO.bat
echo Para detenerla, cierra las dos ventanas "EspaciosCloud - API" y "EspaciosCloud - Web".
echo.
pause
