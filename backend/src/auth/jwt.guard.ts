import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

/** Protege rutas: exige un token JWT válido en la cabecera Authorization: Bearer <token>. */
@Injectable()
export class JwtGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}

  canActivate(contexto: ExecutionContext): boolean {
    const req = contexto.switchToHttp().getRequest();
    const cabecera: string | undefined = req.headers['authorization'];
    if (!cabecera || !cabecera.startsWith('Bearer ')) {
      throw new UnauthorizedException('Falta el token de autenticación.');
    }
    try {
      req.usuario = this.jwt.verify(cabecera.slice(7));
      return true;
    } catch {
      throw new UnauthorizedException('Token inválido o expirado.');
    }
  }
}
