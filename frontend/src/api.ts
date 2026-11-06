// Cliente de la API del backend NestJS.
const BASE = 'http://localhost:3000/api';

export interface Espacio {
  id: number;
  nombre: string;
  tipo: string;
  tarifaBase: number;
  aforo: number;
}

export interface Franja {
  hora: number;
  precio: number;
  categoria: 'valle' | 'pico' | 'normal';
  factor: number;
  disponible: boolean;
}

export interface Disponibilidad {
  espacio: Espacio;
  fecha: string;
  ocupacionPct: number;
  antelacionHoras: number;
  franjas: Franja[];
}

export async function getEspacios(): Promise<Espacio[]> {
  const r = await fetch(`${BASE}/espacios`);
  return r.json();
}

export async function getDisponibilidad(espacioId: number, fecha: string): Promise<Disponibilidad> {
  const r = await fetch(`${BASE}/espacios/${espacioId}/disponibilidad?fecha=${fecha}`);
  return r.json();
}

// Token JWT guardado al iniciar sesión; se envía en las rutas protegidas.
function token(): string {
  return localStorage.getItem('ym-token') || '';
}
function authHeaders(): Record<string, string> {
  return { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` };
}

export async function crearReserva(espacioId: number, fecha: string, hora: number, cliente: string) {
  const r = await fetch(`${BASE}/reservas`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ espacioId, fecha, hora, cliente }),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.message || 'Error al reservar');
  return data;
}

/* ============ Reservas del usuario (persistidas en SQL Server) ============ */
export interface MiReserva {
  id: number;
  espacio: string;
  tipo: string;
  fecha: string;
  hora: number;
  precio: number;
  estado: 'confirmada' | 'cancelada';
}

export async function getMisReservas(): Promise<MiReserva[]> {
  const r = await fetch(`${BASE}/reservas/mias`, { headers: authHeaders() });
  if (!r.ok) throw new Error('No se pudieron cargar tus reservas');
  return r.json();
}

export async function cancelarReserva(id: number): Promise<void> {
  const r = await fetch(`${BASE}/reservas/${id}/cancelar`, {
    method: 'PATCH',
    headers: authHeaders(),
  });
  if (!r.ok) {
    const data = await r.json().catch(() => null);
    throw new Error(mensajeError(data, 'No se pudo cancelar la reserva'));
  }
}

/* ============ Autenticación (cuentas reales en SQL Server) ============ */
export type Rol = 'cliente' | 'admin';

export interface UsuarioApi {
  id: number;
  nombre: string;
  email: string;
  rol: Rol;
}

export interface RespuestaAuth {
  token: string;
  usuario: UsuarioApi;
}

// El backend puede devolver message como texto o como arreglo de validaciones.
function mensajeError(data: any, porDefecto: string): string {
  if (!data) return porDefecto;
  if (Array.isArray(data.message)) return data.message.join(' ');
  return data.message || porDefecto;
}

export async function registro(
  nombre: string,
  email: string,
  password: string,
  rol: Rol = 'cliente',
): Promise<RespuestaAuth> {
  const r = await fetch(`${BASE}/auth/registro`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nombre, email, password, rol }),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(mensajeError(data, 'No se pudo crear la cuenta'));
  return data;
}

export async function login(email: string, password: string): Promise<RespuestaAuth> {
  const r = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(mensajeError(data, 'No se pudo iniciar sesión'));
  return data;
}
