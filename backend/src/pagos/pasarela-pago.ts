// T022 · Puerto IPasarelaPago (frontera «Interfaz Pasarela» del diagrama de robustez).
// GestorReserva depende de esta interfaz; el proveedor concreto se elige en PagosModule.

export const PASARELA_PAGO = Symbol('PASARELA_PAGO');

export interface ResultadoCobro {
  aprobado: boolean;
  nroOperacion?: string;
  motivo?: string;
}

export interface IPasarelaPago {
  /** Cobra `monto` usando el token generado en el navegador. Nunca recibe el número de tarjeta. */
  cobrar(monto: number, referencia: string, tokenPago: string): Promise<ResultadoCobro>;
  /** Anula un cobro aprobado (p. ej., si la reserva venció mientras se cobraba). */
  anular(nroOperacion: string): Promise<void>;
}

/** Medios de pago admitidos (FR-007): tarjeta de crédito o débito, y billetera Yape/Plin. */
export const MEDIOS_PAGO = ['tarjeta', 'yape'] as const;
export type MedioPago = (typeof MEDIOS_PAGO)[number];

/** Prefijo del token que genera la pasarela en el navegador para cada medio. */
const PREFIJO: Record<MedioPago, RegExp> = { tarjeta: /^tkn_(?:test|live)_/, yape: /^tkn_yape_/ };

export function tokenCorrespondeA(medio: MedioPago, tokenPago: string): boolean {
  return PREFIJO[medio].test(tokenPago || '');
}

/** Últimos 4 dígitos que el token expone (de la tarjeta o del celular) para mostrarlos en el comprobante. */
export function ultimos4DelToken(tokenPago: string): string {
  const m = /^tkn_(?:test|live|yape)_(\d{4})_/.exec(tokenPago || '');
  return m ? m[1] : '0000';
}

/** Texto del medio de pago para el comprobante: «Tarjeta •••• 1111» o «Yape/Plin •••• 5678». */
export function detalleMedio(medio: string, ultimos4: string): string {
  return `${medio === 'yape' ? 'Yape/Plin' : 'Tarjeta'} •••• ${ultimos4}`;
}
