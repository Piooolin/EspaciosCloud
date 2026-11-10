@echo off
chcp 65001 >nul
title EspaciosCloud - Simular vencimiento del plazo
rem Solo para la demostracion: adelanta 11 minutos la fecha limite de las reservas PENDIENTES,
rem asi el curso alterno 10b (E04 "Se agoto el tiempo para pagar") se muestra sin esperar 10 minutos.
sqlcmd -S localhost -E -C -b -I -d espacioscloud -Q "SET NOCOUNT ON; UPDATE reservas SET fechaLimitePago = DATEADD(minute,-11,fechaLimitePago) WHERE estado='pendiente'; SELECT @@ROWCOUNT AS reservas_vencidas;"
echo.
echo Ahora presiona "Pagar" en la pantalla de pago: el sistema respondera que se agoto el tiempo.
echo (El temporizador tambien las liberara solo en menos de 60 segundos.)
pause
