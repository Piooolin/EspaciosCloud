@echo off
chcp 65001 >nul
title EspaciosCloud - Datos de demostracion
cd /d "%~dp0"
echo Limpiando reservas y cargando datos de demostracion (requiere la API encendida)...
node scripts\datos-demo.mjs
echo.
pause
