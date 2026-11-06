// T005 · Reloj inyectable (research.md D6).
// Toda regla que depende del tiempo (antelación, plazo de pago, vencimiento) pide la hora al RELOJ,
// así las pruebas pueden adelantarlo sin esperar 10 minutos reales.

export const RELOJ = Symbol('RELOJ');

export interface Reloj {
  ahora(): Date;
}

export class RelojSistema implements Reloj {
  ahora(): Date {
    return new Date();
  }
}

/** Fecha local en formato YYYY-MM-DD. */
export function fechaISO(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Inicio de una franja horaria (hora local). */
export function inicioFranja(fecha: string, hora: number): Date {
  const [y, m, d] = fecha.split('-').map(Number);
  return new Date(y, m - 1, d, hora, 0, 0, 0);
}

// Las columnas DECIMAL de SQL Server llegan como texto: este transformador las devuelve como número.
export const numerico = {
  to: (valor: number) => valor,
  from: (valor: string | number | null) => (valor == null ? valor : Number(valor)),
};
