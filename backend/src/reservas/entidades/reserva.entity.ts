// T009 · Reserva (entidad central del dominio) con el Tarifario embebido.
// Controla sus propios estados según la máquina de estados de ICONIX (Fase III, 3.2).

import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';
import { numerico } from '../../comun/reloj';
import { FECHA_HORA, TEXTO } from '../../comun/base-datos';
import type { Tarifario } from '../../precios/motor-precios.service';
import { TransicionInvalida } from '../errores';

export type EstadoReserva = 'pendiente' | 'confirmada' | 'cancelada';
export type MotivoCancelacion = 'desistida' | 'vencida';

export const PLAZO_PAGO_MS = 10 * 60 * 1000; // RN-05
export const ESTADOS_ACTIVOS: EstadoReserva[] = ['pendiente', 'confirmada'];

const dec4 = { precision: 10, scale: 4, transformer: numerico } as const;

@Entity('reservas')
// RN-04 · Integridad (principio II): una sola reserva ACTIVA por franja. Índice único FILTRADO:
// las canceladas no ocupan la franja. La base rechaza el segundo INSERT activo (SQL Server 2627/2601, PostgreSQL 23505).
@Index('UQ_reserva_franja_activa', ['espacioId', 'fecha', 'hora'], {
  unique: true,
  where: "estado IN ('pendiente','confirmada')",
})
export class Reserva {
  @PrimaryGeneratedColumn()
  id: number;

  @Index('UQ_reserva_codigo', { unique: true })
  @Column({ length: 20 })
  codigo: string;

  @Column()
  usuarioId: number;

  @Column()
  espacioId: number;

  @Column({ length: 10 })
  fecha: string;

  @Column()
  hora: number;

  @Column()
  cliente: string;

  @Column({ length: 12, default: 'pendiente' })
  estado: EstadoReserva;

  @Column({ type: TEXTO, length: 12, nullable: true })
  motivoCancelacion: MotivoCancelacion | null;

  @Column({ type: FECHA_HORA })
  fechaRegistro: Date;

  @Column({ type: FECHA_HORA })
  fechaLimitePago: Date;

  // ---- Tarifario (RN-03: el precio cobrado queda congelado) ----
  @Column('decimal', { precision: 10, scale: 2, transformer: numerico })
  precio: number;

  @Column('decimal', { precision: 10, scale: 2, transformer: numerico })
  tarifaBase: number;

  @Column('decimal', dec4)
  factorAntelacion: number;

  @Column('decimal', dec4)
  factorOcupacion: number;

  @Column('decimal', dec4)
  factorTipoHora: number;

  @Column('decimal', dec4)
  factorTotal: number;

  @Column({ length: 8 })
  categoria: string;

  /** Constructor de dominio: Reserva(cliente, franja, tarifario) → PENDIENTE con plazo de 10 min. */
  static crear(p: {
    usuarioId: number;
    cliente: string;
    espacioId: number;
    fecha: string;
    hora: number;
    tarifario: Tarifario;
    ahora: Date;
  }): Reserva {
    const r = new Reserva();
    r.codigo = Reserva.generarCodigo(p.ahora);
    r.usuarioId = p.usuarioId;
    r.cliente = p.cliente;
    r.espacioId = p.espacioId;
    r.fecha = p.fecha;
    r.hora = p.hora;
    r.estado = 'pendiente';
    r.motivoCancelacion = null;
    r.fechaRegistro = p.ahora;
    r.fechaLimitePago = new Date(p.ahora.getTime() + PLAZO_PAGO_MS);
    r.precio = p.tarifario.tarifaFinal;
    r.tarifaBase = p.tarifario.tarifaBase;
    r.factorAntelacion = p.tarifario.factorAntelacion;
    r.factorOcupacion = p.tarifario.factorOcupacion;
    r.factorTipoHora = p.tarifario.factorTipoHora;
    r.factorTotal = p.tarifario.factorTotal;
    r.categoria = p.tarifario.categoria;
    return r;
  }

  static generarCodigo(ahora: Date): string {
    const p = (n: number) => String(n).padStart(2, '0');
    const sufijo = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, 'X');
    return `EC-${String(ahora.getFullYear()).slice(2)}${p(ahora.getMonth() + 1)}${p(ahora.getDate())}-${sufijo}`;
  }

  estaVencida(ahora: Date): boolean {
    return this.estado === 'pendiente' && ahora.getTime() > new Date(this.fechaLimitePago).getTime();
  }

  segundosRestantes(ahora: Date): number {
    if (this.estado !== 'pendiente') return 0;
    return Math.max(0, Math.floor((new Date(this.fechaLimitePago).getTime() - ahora.getTime()) / 1000));
  }

  /** PENDIENTE → CONFIRMADA (pago aprobado dentro del plazo). */
  confirmar(): void {
    if (this.estado !== 'pendiente') {
      throw new TransicionInvalida(`La reserva ${this.codigo} no está pendiente (estado: ${this.estado}).`);
    }
    this.estado = 'confirmada';
  }

  /** PENDIENTE → CANCELADA (el Cliente desiste o vence el plazo). */
  cancelar(motivo: MotivoCancelacion): void {
    if (this.estado !== 'pendiente') {
      throw new TransicionInvalida(`Solo se puede cancelar una reserva pendiente (estado: ${this.estado}).`);
    }
    this.estado = 'cancelada';
    this.motivoCancelacion = motivo;
  }

  get tarifario(): Omit<Tarifario, 'antelacionHoras' | 'ocupacionPct'> {
    return {
      tarifaBase: this.tarifaBase,
      factorAntelacion: this.factorAntelacion,
      factorOcupacion: this.factorOcupacion,
      factorTipoHora: this.factorTipoHora,
      factorTotal: this.factorTotal,
      tarifaFinal: this.precio,
      categoria: this.categoria as Tarifario['categoria'],
    };
  }
}
