// Espacio (cancha) que se alquila. Tabla 'espacios' de la línea base de ADS I.
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { numerico } from '../comun/reloj';

@Entity('espacios')
export class Espacio {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nombre: string;

  @Column()
  tipo: string; // p. ej. "Fútbol 7"

  @Column('decimal', { precision: 10, scale: 2, transformer: numerico })
  tarifaBase: number; // tarifa base por hora (S/)

  @Column()
  aforo: number;
}
