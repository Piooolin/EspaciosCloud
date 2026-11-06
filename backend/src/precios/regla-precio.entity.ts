// T006 · ReglaPrecio (clase de dominio del diagrama de clases ICONIX).
// Experto en información: conoce los ajustes y por eso calcula el factor (RN-02).

import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { numerico } from '../comun/reloj';

export type Categoria = 'valle' | 'normal' | 'pico';

export interface Factores {
  factorAntelacion: number; // ajuste negativo (incentivo por reservar con tiempo)
  factorOcupacion: number; // ajuste positivo por demanda
  factorTipoHora: number; // +pico / −valle / 0
  factorTotal: number; // 1 + ajustes, acotado entre factorMinimo y factorMaximo
  categoria: Categoria;
}

const r4 = (n: number) => Math.round(n * 10000) / 10000;
const horas = (csv: string) => csv.split(',').map((h) => Number(h.trim())).filter((h) => !isNaN(h));

@Entity('reglas_precio')
export class ReglaPrecio {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  espacioId: number;

  @Column('decimal', { precision: 10, scale: 2, transformer: numerico })
  tarifaBase: number;

  @Column('decimal', { precision: 4, scale: 2, default: 0.2, transformer: numerico })
  ajusteAntelacionMax: number;

  @Column('decimal', { precision: 4, scale: 2, default: 0.5, transformer: numerico })
  ajusteOcupacionMax: number;

  @Column('decimal', { precision: 4, scale: 2, default: 0.25, transformer: numerico })
  ajusteHoraPico: number;

  @Column('decimal', { precision: 4, scale: 2, default: 0.15, transformer: numerico })
  ajusteHoraValle: number;

  @Column('decimal', { precision: 4, scale: 2, default: 0.7, transformer: numerico })
  factorMinimo: number;

  @Column('decimal', { precision: 4, scale: 2, default: 1.8, transformer: numerico })
  factorMaximo: number;

  @Column({ length: 60, default: '18,19,20,21' })
  horasPico: string;

  @Column({ length: 60, default: '8,9,10,14,15' })
  horasValle: string;

  @Column({ default: true })
  vigente: boolean;

  /** Antelación máxima (horas) a partir de la cual el descuento es total. */
  static readonly ANTELACION_TOPE_HORAS = 72;

  tipoHora(hora: number): Categoria {
    if (horas(this.horasPico).includes(hora)) return 'pico';
    if (horas(this.horasValle).includes(hora)) return 'valle';
    return 'normal';
  }

  /**
   * factor = 1 − antelación + ocupación ± tipo de hora, acotado a [factorMinimo, factorMaximo].
   * @param antelacionHoras horas completas que faltan para el inicio de la franja
   * @param ocupacionPct    porcentaje de franjas del día con reserva activa (0–100)
   */
  calcularFactor(antelacionHoras: number, ocupacionPct: number, hora: number): Factores {
    const tope = ReglaPrecio.ANTELACION_TOPE_HORAS;
    const a = Math.min(Math.max(antelacionHoras, 0), tope);
    const factorAntelacion = -(a / tope) * this.ajusteAntelacionMax;
    const factorOcupacion = (Math.min(Math.max(ocupacionPct, 0), 100) / 100) * this.ajusteOcupacionMax;
    const categoria = this.tipoHora(hora);
    const factorTipoHora =
      categoria === 'pico' ? this.ajusteHoraPico : categoria === 'valle' ? -this.ajusteHoraValle : 0;
    const bruto = 1 + factorAntelacion + factorOcupacion + factorTipoHora;
    const factorTotal = Math.min(Math.max(bruto, this.factorMinimo), this.factorMaximo);
    return {
      factorAntelacion: r4(factorAntelacion),
      factorOcupacion: r4(factorOcupacion),
      factorTipoHora: r4(factorTipoHora),
      factorTotal: r4(factorTotal),
      categoria,
    };
  }
}
