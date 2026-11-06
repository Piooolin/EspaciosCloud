// T007 · MotorPrecios (control «Calcular tarifa dinámica» del diagrama de robustez).
// MotorPrecios.calcularTarifa(regla, franja, ocupación) → Tarifario   (secuencias 1 y 2 de ICONIX)

import { Injectable } from '@nestjs/common';
import { Categoria, ReglaPrecio } from './regla-precio.entity';
import { inicioFranja } from '../comun/reloj';

/** Desglose del cálculo con el que se cobra una reserva (entidad Tarifario del dominio). */
export interface Tarifario {
  tarifaBase: number;
  antelacionHoras: number;
  ocupacionPct: number;
  factorAntelacion: number;
  factorOcupacion: number;
  factorTipoHora: number;
  factorTotal: number;
  tarifaFinal: number;
  categoria: Categoria;
}

export const HORA_APERTURA = 8;
export const HORA_CIERRE = 22; // exclusivo: la última franja empieza a las 21:00
export const FRANJAS_POR_DIA = HORA_CIERRE - HORA_APERTURA;

@Injectable()
export class MotorPrecios {
  /** Horas COMPLETAS entre ahora y el inicio de la franja (research.md D2). */
  static horasDeAntelacion(fecha: string, hora: number, ahora: Date): number {
    const ms = inicioFranja(fecha, hora).getTime() - ahora.getTime();
    return ms > 0 ? Math.floor(ms / 3_600_000) : 0;
  }

  static ocupacionPct(reservasActivas: number): number {
    return Math.round((reservasActivas / FRANJAS_POR_DIA) * 100);
  }

  calcularTarifa(regla: ReglaPrecio, fecha: string, hora: number, ocupacionPct: number, ahora: Date): Tarifario {
    const antelacionHoras = MotorPrecios.horasDeAntelacion(fecha, hora, ahora);
    const f = regla.calcularFactor(antelacionHoras, ocupacionPct, hora);
    const tarifaFinal = Math.round(regla.tarifaBase * f.factorTotal * 100) / 100;
    return { tarifaBase: regla.tarifaBase, antelacionHoras, ocupacionPct, ...f, tarifaFinal };
  }
}
