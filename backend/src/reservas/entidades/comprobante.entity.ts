// T009 · Comprobante: lo emite la Reserva al confirmarse (hallazgo de la revisión crítica ICONIX).
import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';
import { numerico } from '../../comun/reloj';
import { FECHA_HORA } from '../../comun/base-datos';

@Entity('comprobantes')
export class Comprobante {
  @PrimaryGeneratedColumn()
  id: number;

  @Index('UQ_comprobante_numero', { unique: true })
  @Column({ length: 20 })
  numero: string;

  @Index('UQ_comprobante_reserva', { unique: true })
  @Column()
  reservaId: number;

  @Column({ type: FECHA_HORA })
  fechaEmision: Date;

  @Column('decimal', { precision: 10, scale: 2, transformer: numerico })
  montoTotal: number;

  @Column({ length: 40 })
  nroOperacion: string;

  static numeroPara(reservaId: number): string {
    return `C001-${String(reservaId).padStart(6, '0')}`;
  }
}
