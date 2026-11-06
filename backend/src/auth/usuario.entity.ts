// Entidad de cuenta de usuario, mapeada a la tabla 'usuarios' de SQL Server.

import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';

export type Rol = 'cliente' | 'admin';

@Entity('usuarios')
// No pueden existir dos cuentas con el mismo correo (lo garantiza SQL Server).
@Unique('UQ_usuario_email', ['email'])
export class Usuario {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nombre: string;

  @Column()
  email: string;

  // Se almacena solo el hash bcrypt de la contraseña, nunca el texto plano.
  @Column()
  passwordHash: string;

  @Column({ default: 'cliente' })
  rol: Rol;

  @CreateDateColumn()
  creadoEn: Date;
}

// DTOs (datos que envía el frontend; no son tablas).
export interface RegistroDto {
  nombre: string;
  email: string;
  password: string;
  rol?: Rol;
}

export interface LoginDto {
  email: string;
  password: string;
}
