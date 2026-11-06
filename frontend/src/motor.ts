/**
 * Espejo en el cliente del MOTOR DE YIELD MANAGEMENT del backend
 * (backend/src/espacios/yield-pricing.service.ts).
 *
 * Usa exactamente las mismas constantes, fórmula y redondeo, por lo que
 * reproduce los precios del backend al céntimo. Se usa para el SIMULADOR de
 * ocupación y para el DESGLOSE "¿cómo se calculó este precio?".
 */
export const MOTOR = {
  ANTELACION_MAX: 0.20,
  OCUPACION_MAX: 0.50,
  VALLE: 0.15,
  PICO: 0.25,
  MIN: 0.70,
  MAX: 1.80,
  HORAS_PICO: [18, 19, 20, 21],
  HORAS_VALLE: [8, 9, 10, 14, 15],
};

export type Categoria = 'valle' | 'normal' | 'pico';

export interface Desglose {
  base: number;
  antelacionHoras: number;
  ocupacionPct: number;
  hora: number;
  categoria: Categoria;
  pasoAntelacion: number; // delta aplicado (≤ 0)
  pasoOcupacion: number;  // delta aplicado (≥ 0)
  pasoHora: number;       // delta aplicado (pico +, valle −, normal 0)
  factorBruto: number;    // antes del límite de seguridad
  factorFinal: number;    // después del clamp (redondeado a 2 dec, igual que el backend)
  factorExacto: number;   // después del clamp, sin redondear (reproduce el precio)
  clamp: 'inferior' | 'superior' | null;
  precio: number;
}

const r2 = (n: number) => Math.round(n * 100) / 100;

export function calcular(
  base: number,
  antelacionHoras: number,
  ocupacionPct: number,
  hora: number,
): Desglose {
  let factor = 1.0;

  // 1) Antelación
  let pasoAntelacion = 0;
  if (antelacionHoras >= 72) pasoAntelacion = -MOTOR.ANTELACION_MAX;
  else if (antelacionHoras > 0) pasoAntelacion = -(antelacionHoras / 72) * MOTOR.ANTELACION_MAX;
  factor += pasoAntelacion;

  // 2) Ocupación
  const pasoOcupacion = (ocupacionPct / 100) * MOTOR.OCUPACION_MAX;
  factor += pasoOcupacion;

  // 3) Tipo de hora
  let categoria: Categoria = 'normal';
  let pasoHora = 0;
  if (MOTOR.HORAS_PICO.includes(hora)) { pasoHora = MOTOR.PICO; categoria = 'pico'; }
  else if (MOTOR.HORAS_VALLE.includes(hora)) { pasoHora = -MOTOR.VALLE; categoria = 'valle'; }
  factor += pasoHora;

  // 4) Límite de seguridad
  const factorBruto = factor;
  let clamp: Desglose['clamp'] = null;
  if (factor < MOTOR.MIN) { factor = MOTOR.MIN; clamp = 'inferior'; }
  else if (factor > MOTOR.MAX) { factor = MOTOR.MAX; clamp = 'superior'; }

  return {
    base,
    antelacionHoras,
    ocupacionPct,
    hora,
    categoria,
    pasoAntelacion,
    pasoOcupacion,
    pasoHora,
    factorBruto,
    factorFinal: r2(factor),
    factorExacto: factor,
    clamp,
    precio: r2(base * factor),
  };
}

export interface FranjaSim {
  hora: number;
  precio: number;
  categoria: Categoria;
  factor: number;
}

/** Reproduce el tarifario del día para una ocupación hipotética (simulador). */
export function tarifario(
  base: number,
  antelacionHoras: number,
  ocupacionPct: number,
  h0 = 8,
  h1 = 22,
): FranjaSim[] {
  const out: FranjaSim[] = [];
  for (let h = h0; h < h1; h++) {
    const d = calcular(base, antelacionHoras, ocupacionPct, h);
    out.push({ hora: h, precio: d.precio, categoria: d.categoria, factor: d.factorFinal });
  }
  return out;
}
