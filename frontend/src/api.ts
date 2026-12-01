// Cliente de la API de EspaciosCloud (contrato: specs/001-reservar-espacio/contracts/api-reservas.yaml).
const BASE = (import.meta as any).env?.VITE_API_URL || 'http://localhost:3000/api';

export interface Espacio {
  id: number;
  nombre: string;
  tipo: string;
  tarifaBase: number;
  aforo: number;
}

export type Categoria = 'valle' | 'pico' | 'normal';

/** Desglose del cálculo (entidad Tarifario). */
export interface Tarifario {
  tarifaBase: number;
  antelacionHoras?: number;
  ocupacionPct?: number;
  factorAntelacion: number;
  factorOcupacion: number;
  factorTipoHora: number;
  factorTotal: number;
  tarifaFinal: number;
  categoria: Categoria;
}

export interface Franja {
  hora: number;
  precio: number;
  categoria: Categoria;
  factor: number;
  disponible: boolean;
  /** La franja de hoy ya empezó (no se puede reservar). */
  pasada?: boolean;
  desglose: Tarifario;
}

export interface Disponibilidad {
  espacio: Espacio;
  fecha: string;
  ocupacionPct: number;
  antelacionHoras: number;
  libres: number;
  franjas: Franja[];
}

/** Error de negocio con el código del contrato (FECHA_INVALIDA, FRANJA_TOMADA, …). */
export class ErrorApi extends Error {
  constructor(public status: number, public codigo: string | undefined, message: string, public datos?: any) {
    super(message);
  }
}

function mensajeError(data: any, porDefecto: string): string {
  if (!data) return porDefecto;
  if (Array.isArray(data.message)) return data.message.join(' ');
  return data.message || porDefecto;
}

/** Evento que avisa a la app que el token venció o es inválido (la API respondió 401). */
export const SESION_EXPIRADA = 'ym-sesion-expirada';

async function json<T>(r: Response, porDefecto: string): Promise<T> {
  const data = await r.json().catch(() => null);
  if (r.status === 401 && localStorage.getItem('ym-token')) {
    window.dispatchEvent(new Event(SESION_EXPIRADA));
    throw new ErrorApi(401, 'SESION_EXPIRADA', 'Tu sesión expiró. Vuelve a iniciar sesión.', data);
  }
  if (!r.ok) throw new ErrorApi(r.status, data?.codigo, mensajeError(data, porDefecto), data);
  return data as T;
}

// Token JWT guardado al iniciar sesión; se envía en las rutas protegidas.
function token(): string {
  return localStorage.getItem('ym-token') || '';
}
function authHeaders(): Record<string, string> {
  return { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` };
}

/* ============ Secuencia 1 · disponibilidad con tarifa dinámica ============ */
export async function getEspacios(): Promise<Espacio[]> {
  return json(await fetch(`${BASE}/espacios`), 'No se pudieron cargar los espacios');
}

export async function getDisponibilidad(espacioId: number, fecha: string): Promise<Disponibilidad> {
  return json(await fetch(`${BASE}/espacios/${espacioId}/disponibilidad?fecha=${fecha}`), 'No se pudo consultar la disponibilidad');
}

/* ============ Secuencia 2 · reserva PENDIENTE (10 min) ============ */
export interface ReservaPendiente {
  id: number;
  codigo: string;
  estado: 'pendiente';
  precio: number;
  desglose: Tarifario;
  fechaLimitePago: string;
  segundosRestantes: number;
}

/** Curso 7a (E02): la tarifa cambió entre la grilla y la confirmación. */
export class TarifaActualizada extends Error {
  constructor(public precio: number, public precioAnterior: number, public ocupacionPct: number,
              public antelacionHoras: number, public desglose: Tarifario) {
    super('La tarifa de esta franja se actualizó');
  }
}
/** Curso 7b (E01): otro cliente tomó la franja. */
export class FranjaTomada extends Error {}
export class PagoRechazado extends Error {}
export class ReservaVencida extends Error {}

export async function crearReserva(
  espacioId: number, fecha: string, hora: number, cliente: string, tarifaMostrada: number,
): Promise<ReservaPendiente> {
  try {
    return await json(await fetch(`${BASE}/reservas`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ espacioId, fecha, hora, cliente, tarifaMostrada }),
    }), 'Error al reservar');
  } catch (e) {
    if (e instanceof ErrorApi && e.codigo === 'TARIFA_ACTUALIZADA') {
      const d = e.datos;
      throw new TarifaActualizada(d.precio, d.precioAnterior, d.ocupacionPct, d.antelacionHoras, d.desglose);
    }
    if (e instanceof ErrorApi && e.codigo === 'FRANJA_TOMADA') throw new FranjaTomada(e.message);
    throw e;
  }
}

/* ============ Secuencia 3 · pago con pasarela (token) y comprobante ============ */

/**
 * Tokenizador de la pasarela en modo sandbox (research.md D3). En producción lo provee el SDK de la
 * pasarela (Culqi.js / Niubiz): el número de tarjeta nunca sale del navegador hacia nuestra API.
 */
export function tokenizarTarjeta(numero: string): string {
  const digitos = numero.replace(/\D/g, '');
  if (digitos.length < 13) throw new PagoRechazado('Revisa el número de tarjeta.');
  return `tkn_test_${digitos.slice(-4)}_${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Tokenizador de Yape/Plin en modo sandbox (research.md D9). En producción la pasarela recibe el celular y el
 * código de aprobación que el Cliente genera en su app y devuelve un token; la API solo recibe ese token.
 */
export function tokenizarYape(celular: string, codigo: string): string {
  const digitos = celular.replace(/\D/g, '');
  if (!/^9\d{8}$/.test(digitos) || !/^\d{6}$/.test(codigo.trim())) throw new PagoRechazado('Revisa el celular y el código.');
  return `tkn_yape_${digitos.slice(-4)}_${Math.random().toString(36).slice(2, 10)}`;
}

export interface ResultadoPago {
  id: number;
  codigo: string;
  estado: 'confirmada';
  nroOperacion: string;
  medio: string;
  detalle: string;
  comprobante: { numero: string; fechaEmision: string };
}

export async function pagarReserva(id: number, medio: string, tokenPago: string): Promise<ResultadoPago> {
  try {
    return await json(await fetch(`${BASE}/reservas/${id}/pagar`, {
      method: 'POST', headers: authHeaders(), body: JSON.stringify({ medio, tokenPago }),
    }), 'No se pudo procesar el pago');
  } catch (e) {
    if (e instanceof ErrorApi && e.status === 410) throw new ReservaVencida(e.message);
    if (e instanceof ErrorApi && e.status === 402) throw new PagoRechazado(e.message);
    throw e;
  }
}

/** Descarga el comprobante en PDF generado por la API. */
export async function descargarComprobante(id: number, codigo: string): Promise<void> {
  const r = await fetch(`${BASE}/reservas/${id}/comprobante`, { headers: authHeaders() });
  if (r.status === 401) {
    window.dispatchEvent(new Event(SESION_EXPIRADA));
    throw new Error('Tu sesión expiró. Vuelve a iniciar sesión.');
  }
  if (!r.ok) throw new Error('No se pudo descargar el comprobante');
  const url = URL.createObjectURL(await r.blob());
  const a = document.createElement('a');
  a.href = url;
  a.download = `comprobante-${codigo}.pdf`;
  a.click();
  URL.revokeObjectURL(url);
}

/* ============ Reservas del usuario ============ */
export interface MiReserva {
  id: number;
  codigo: string;
  espacio: string;
  tipo: string;
  fecha: string;
  hora: number;
  precio: number;
  estado: 'pendiente' | 'confirmada' | 'cancelada';
  motivoCancelacion: 'desistida' | 'vencida' | null;
  segundosRestantes: number;
  comprobante: string | null;
}

export async function getMisReservas(): Promise<MiReserva[]> {
  return json(await fetch(`${BASE}/reservas/mias`, { headers: authHeaders() }), 'No se pudieron cargar tus reservas');
}

/** Curso 9a: el Cliente desiste de una reserva pendiente. */
export async function cancelarReserva(id: number): Promise<void> {
  await json(await fetch(`${BASE}/reservas/${id}/cancelar`, { method: 'PATCH', headers: authHeaders() }),
    'No se pudo cancelar la reserva');
}

/* ============ Autenticación (cuentas en SQL Server) ============ */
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

export async function registro(nombre: string, email: string, password: string): Promise<RespuestaAuth> {
  return json(await fetch(`${BASE}/auth/registro`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nombre, email, password }),
  }), 'No se pudo crear la cuenta');
}

export async function login(email: string, password: string): Promise<RespuestaAuth> {
  return json(await fetch(`${BASE}/auth/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  }), 'No se pudo iniciar sesión');
}
