// Prepara datos de demostración: limpia las reservas de la base de DESARROLLO y crea un segundo cliente
// (Carla) con reservas ya pagadas, para que la grilla muestre franjas ocupadas y ocupación > 0 %.
// Uso: node scripts/datos-demo.mjs   (con la API corriendo en http://localhost:3000)
import { execSync } from 'node:child_process';

const API = process.env.API_URL || 'http://localhost:3000/api';
const DIAS = Number(process.env.DIAS || 3);
const p2 = (n) => String(n).padStart(2, '0');
const d = new Date(Date.now() + DIAS * 86400000);
const FECHA = `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;

// Cuenta de prueba solo para la demostración local
const CARLA = { nombre: 'Carla Rivas', email: 'carla@demo.pe', password: 'demo12345' };

async function api(method, ruta, token, body) {
  const r = await fetch(API + ruta, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: r.status, body: await r.json().catch(() => null) };
}

try {
  await api('GET', '/espacios');
} catch {
  console.error('La API no responde en', API, '— ejecuta primero INICIAR-PLATAFORMA.bat');
  process.exit(1);
}

// 1) Base limpia (QUOTED_IDENTIFIER ON por el índice filtrado: research.md D8)
execSync('sqlcmd -S localhost -E -C -b -I -d espacioscloud -Q "SET NOCOUNT ON; DELETE FROM comprobantes; DELETE FROM pagos; DELETE FROM reservas;"',
  { stdio: 'inherit' });

// 2) Cliente Carla (se registra la primera vez)
let auth = await api('POST', '/auth/login', null, { email: CARLA.email, password: CARLA.password });
if (auth.status !== 201 && auth.status !== 200) auth = await api('POST', '/auth/registro', null, CARLA);
const token = auth.body.token;

// 3) Dos reservas de Carla ya pagadas en la Cancha A
for (const hora of [12, 19]) {
  const r = await api('POST', '/reservas', token, { espacioId: 1, fecha: FECHA, hora, cliente: CARLA.nombre });
  await api('POST', `/reservas/${r.body.id}/pagar`, token, { medio: 'tarjeta', tokenPago: `tkn_test_1111_demo${hora}` });
}

console.log('');
console.log('Datos de demostración listos.');
console.log(`  Fecha sugerida para la demo: ${FECHA} (Cancha Sintética A: 12:00 y 19:00 ocupadas)`);
console.log(`  Segundo cliente para mostrar "franja tomada": ${CARLA.email} / ${CARLA.password}`);
