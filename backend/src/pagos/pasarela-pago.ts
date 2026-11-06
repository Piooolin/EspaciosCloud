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

/** Últimos 4 dígitos que el token expone para mostrarlos en el comprobante. */
export function ultimos4DelToken(tokenPago: string): string {
  const m = /^tkn_(?:test|live)_(\d{4})_/.exec(tokenPago || '');
  return m ? m[1] : '0000';
}
