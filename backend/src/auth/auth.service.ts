import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  BadRequestException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { Usuario, Rol, RegistroDto, LoginDto } from './usuario.entity';

@Injectable()
export class AuthService implements OnModuleInit {
  constructor(
    @InjectRepository(Usuario)
    private readonly usuariosRepo: Repository<Usuario>,
    private readonly jwt: JwtService,
  ) {}

  /** Siembra dos cuentas de ejemplo (admin y cliente) la primera vez. */
  async onModuleInit(): Promise<void> {
    await this.sembrarSiNoExiste('Administrador', 'admin@yield.pe', 'admin1234', 'admin');
    await this.sembrarSiNoExiste('Diego', 'diego@cliente.pe', 'cliente1234', 'cliente');
  }

  private async sembrarSiNoExiste(nombre: string, email: string, password: string, rol: Rol) {
    const existe = await this.usuariosRepo.findOne({ where: { email } });
    if (!existe) {
      const passwordHash = await bcrypt.hash(password, 10);
      await this.usuariosRepo.save(
        this.usuariosRepo.create({ nombre, email, passwordHash, rol }),
      );
    }
  }

  /** Crea una cuenta nueva. El correo es único; la contraseña se guarda hasheada. */
  async registrar(dto: RegistroDto) {
    const nombre = (dto.nombre || '').trim();
    const email = (dto.email || '').trim().toLowerCase();
    const password = dto.password || '';

    if (!nombre || !email || !password) {
      throw new BadRequestException('Nombre, correo y contraseña son obligatorios.');
    }
    if (password.length < 6) {
      throw new BadRequestException('La contraseña debe tener al menos 6 caracteres.');
    }

    const existe = await this.usuariosRepo.findOne({ where: { email } });
    if (existe) {
      throw new ConflictException('Ya existe una cuenta registrada con ese correo.');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const usuario = await this.usuariosRepo.save(
      this.usuariosRepo.create({
        nombre,
        email,
        passwordHash,
        rol: 'cliente', // FR-013 (T041): el registro público nunca crea administradores
      }),
    );
    return this.respuestaAuth(usuario);
  }

  /** Valida las credenciales contra la base de datos y devuelve un token. */
  async login(dto: LoginDto) {
    const email = (dto.email || '').trim().toLowerCase();
    const usuario = await this.usuariosRepo.findOne({ where: { email } });
    if (!usuario) {
      throw new UnauthorizedException('Correo o contraseña incorrectos.');
    }
    const coincide = await bcrypt.compare(dto.password || '', usuario.passwordHash);
    if (!coincide) {
      throw new UnauthorizedException('Correo o contraseña incorrectos.');
    }
    return this.respuestaAuth(usuario);
  }

  /** Devuelve los datos del usuario autenticado (usado por la ruta protegida). */
  async perfil(id: number) {
    const usuario = await this.usuariosRepo.findOne({ where: { id } });
    if (!usuario) throw new UnauthorizedException();
    return this.publico(usuario);
  }

  private respuestaAuth(usuario: Usuario) {
    const token = this.jwt.sign({ sub: usuario.id, email: usuario.email, rol: usuario.rol });
    return { token, usuario: this.publico(usuario) };
  }

  // Nunca exponemos el passwordHash al frontend.
  private publico(u: Usuario) {
    return { id: u.id, nombre: u.nombre, email: u.email, rol: u.rol };
  }
}
