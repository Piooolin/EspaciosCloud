import { Injectable } from '@nestjs/common';

/**
 * MOTOR DE YIELD MANAGEMENT (precios dinámicos).
 *
 * Calcula la tarifa de cada franja horaria a partir de una tarifa base,
 * ajustándola según tres factores: la antelación de la reserva, el nivel de
 * ocupación actual del local y el tipo de hora (valle / pico).
 *
 * Demuestra el uso de: CONSTANTES, VARIABLES, ARREGLOS, CONDICIONALES,
 * BUCLES y FUNCIONES (exigidos por la guía del trabajo final).
 */

// ----- CONSTANTES (reglas de negocio configurables) -----
const FACTOR_ANTELACION_MAX = 0.20; // hasta -20 % por reservar con mucha antelación
const FACTOR_OCUPACION_MAX = 0.50;  // hasta +50 % cuando el local está lleno
const DESCUENTO_VALLE = 0.15;       // -15 % en horas de baja demanda
const RECARGO_PICO = 0.25;          // +25 % en horas de alta demanda
const LIMITE_INFERIOR = 0.70;       // la tarifa nunca baja del 70 % de la base
const LIMITE_SUPERIOR = 1.80;       // ni sube por encima del 180 % de la base

// ----- ARREGLOS de horas clasificadas -----
const HORAS_PICO: number[] = [18, 19, 20, 21];
const HORAS_VALLE: number[] = [8, 9, 10, 14, 15];

export type Categoria = 'valle' | 'pico' | 'normal';

export interface ResultadoTarifa {
  hora: number;
  precio: number;
  categoria: Categoria;
  factor: number;
}

@Injectable()
export class YieldPricingService {
  /**
   * Calcula la tarifa de UNA franja horaria.
   */
  calcularTarifa(
    tarifaBase: number,
    antelacionHoras: number,
    ocupacionPct: number,
    hora: number,
  ): ResultadoTarifa {
    let factor = 1.0; // VARIABLE acumuladora del multiplicador

    // 1) Ajuste por antelación: a mayor antelación, menor precio (incentivo)
    if (antelacionHoras >= 72) {
      factor -= FACTOR_ANTELACION_MAX;
    } else if (antelacionHoras > 0) {
      factor -= (antelacionHoras / 72) * FACTOR_ANTELACION_MAX;
    }

    // 2) Ajuste por ocupación actual: a mayor ocupación, mayor precio
    factor += (ocupacionPct / 100) * FACTOR_OCUPACION_MAX;

    // 3) Ajuste por tipo de hora (recorrido de ARREGLOS con condicionales)
    let categoria: Categoria = 'normal';
    if (HORAS_PICO.includes(hora)) {
      factor += RECARGO_PICO;
      categoria = 'pico';
    } else if (HORAS_VALLE.includes(hora)) {
      factor -= DESCUENTO_VALLE;
      categoria = 'valle';
    }

    // 4) Límites de seguridad (clamp): el precio se mantiene en un rango razonable
    if (factor < LIMITE_INFERIOR) factor = LIMITE_INFERIOR;
    if (factor > LIMITE_SUPERIOR) factor = LIMITE_SUPERIOR;

    const precio = Math.round(tarifaBase * factor * 100) / 100;
    return { hora, precio, categoria, factor: Math.round(factor * 100) / 100 };
  }

  /**
   * Genera el tarifario completo de un día recorriendo todas las franjas (BUCLE).
   */
  generarTarifarioDia(
    tarifaBase: number,
    antelacionHoras: number,
    ocupacionPct: number,
    horaInicio = 8,
    horaFin = 22,
  ): ResultadoTarifa[] {
    const franjas: ResultadoTarifa[] = [];
    for (let h = horaInicio; h < horaFin; h++) {
      franjas.push(this.calcularTarifa(tarifaBase, antelacionHoras, ocupacionPct, h));
    }
    return franjas;
  }
}
