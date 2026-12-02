// T009 · Pago: cada intento de cobro (aprobado o rechazado). Nunca guarda datos de tarjeta (principio IV).
import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';
import { numerico } from '../../comun/reloj';
import { FECHA_HORA, TEXTO } from '../../comun/base-datos';

export type EstadoPago = 'aprobado' | 'rechazado';

@Entity('pagos')
export class Pago {
  @PrimaryGeneratedColumn()
  id: number;

  @Index('IX_pago_reserva')
  @Column()
  reservaId: number;

  @Column('decimal', { precision: 10, scale: 2, transformer: numerico })
  monto: number;

  @Column({ length: 12, default: 'tarjeta' })
  medio: string;

  @Column({ length: 4 })
  ultimos4: string;

  @Column({ type: TEXTO, length: 40, nullable: true })
  referenciaPasarela: string | null;

  @Column({ length: 10 })
  estado: EstadoPago;

  @Column({ type: TEXTO, length: 120, nullable: true })
  motivoRechazo: string | null;

  @Column({ type: FECHA_HORA })
  fechaPago: Date;
}
