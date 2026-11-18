# Quickstart: probar la funcionalidad 001-reservar-espacio

## 1. Requisitos

- Node.js 20 o 22, SQL Server 2022 con autenticación mixta y TCP 1433.
- Bases `espacioscloud` y `espacioscloud_test` con el login de la aplicación como `db_owner` (ver `setup-bd.sql`).

## 2. Configuración

```bash
cp backend/.env.example backend/.env    # completar DB_USER / DB_PASSWORD
cd backend && npm install
cd ../frontend && npm install
```

## 3. Ejecutar

```bash
cd backend && npm run start:dev      # http://localhost:3000/api
cd frontend && npm run dev           # http://localhost:5173
```

Cuenta de prueba: botón **Cliente demo** en la pantalla de inicio (cuenta sembrada al arrancar la API).

## 4. Validar los escenarios de aceptación

| Escenario | Pasos | Resultado esperado |
|---|---|---|
| HU1-1 | Elegir "Cancha Sintética A" y una fecha futura | 14 franjas con precio y categoría |
| HU2-1 | "Reservar" → "Confirmar y pagar" | Pantalla de pago con 10:00 de plazo |
| HU2-3 | Abrir dos navegadores y confirmar la misma franja | El segundo ve "Esa franja ya fue reservada" (E01) |
| HU3-1 | Pagar con 4111 1111 1111 1111 | Comprobante con número de operación; PDF descargable |
| HU3-2 | Pagar con 4000 0000 0000 0002 | Aviso "Fondos insuficientes" (E03) y reintento |
| HU3-4 | Pestaña "Yape / Plin": celular 987 654 321 y código 123456 | Comprobante con "Yape/Plin •••• 4321" |
| HU3-5 | Yape/Plin con un celular terminado en 0002 | Aviso "Saldo insuficiente en Yape/Plin" (E03) y reintento |
| HU4-1 | "Cancelar reserva" en la pantalla de pago | La franja vuelve a estar libre |
| HU4-2 | Esperar 10 min sin pagar | Aviso "Se agotó el tiempo" (E04); franja libre |

## 5. Pruebas automáticas

```bash
cd backend
npm test           # unitarias: motor de precios y dominio Reserva
npm run test:e2e   # e2e: escenarios HU1–HU4 contra espacioscloud_test
```
