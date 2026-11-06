// Modelos de datos del dominio (entidades de TypeORM mapeadas a tablas de SQL Server).
//
// Cada @Entity se convierte en una TABLA; cada @Column en una COLUMNA.
// La conexión y la creación automática de tablas se configuran en app.module.ts.

import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

// Las columnas DECIMAL de SQL Server llegan a JavaScript como texto;
// este transformador las devuelve siempre como número para los cálculos del motor.
const numerico = {
  to: (valor: number) => valor,
  from: (valor: string | number | null) => (valor == null ? valor : Number(valor)),
};

@Entity('espacios')
export class Espacio {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nombre: string;

  @Column()
  tipo: string; // p. ej. "Fútbol 7", "Coworking", "Sala de ensayo"

  @Column('decimal', { precision: 10, scale: 2, transformer: numerico })
  tarifaBase: number; // tarifa base por hora (S/)

  @Column()
  aforo: number;
}

export type EstadoReserva = 'confirmada' | 'cancelada';

@Entity('reservas')
// RESTRICCIÓN ACID: no pueden existir dos reservas ACTIVAS (estado='confirmada')
// para el mismo espacio + fecha + hora. Es un índice único FILTRADO: las reservas
// canceladas no ocupan la franja, así un horario cancelado vuelve a quedar libre.
// SQL Server rechaza el segundo INSERT activo sobre la misma franja (doble reserva).
@Index('UQ_reserva_franja_activa', ['espacioId', 'fecha', 'hora'], {
  unique: true,
  where: "estado = 'confirmada'",
})
export class Reserva {
  @PrimaryGeneratedColumn()
  id: number;

  // Cuenta dueña de la reserva (FK lógica a usuarios.id).
  @Column()
  usuarioId: number;

  @Column()
  espacioId: number;

  @Column({ length: 10 })
  fecha: string; // formato YYYY-MM-DD

  @Column()
  hora: number; // hora de inicio (24h)

  @Column('decimal', { precision: 10, scale: 2, transformer: numerico })
  precio: number; // precio cobrado (calculado por el motor)

  @Column()
  cliente: string; // nombre mostrado en el comprobante

  @Column({ default: 'confirmada' })
  estado: EstadoReserva;
}

// DTO de entrada (no es una tabla): datos que envía el frontend al reservar.
export interface CrearReservaDto {
  espacioId: number;
  fecha: string;
  hora: number;
  cliente: string;
}
