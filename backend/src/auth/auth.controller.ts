import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegistroDto, LoginDto } from './usuario.entity';
import { JwtGuard } from './jwt.guard';
import { Throttle } from '@nestjs/throttler';

// T044 · FR-016: como máximo 10 intentos por minuto y por IP en registro e inicio de sesión.
const LIMITE_AUTH = { default: { limit: 10, ttl: 60_000 } };

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  // POST /api/auth/registro  -> crea la cuenta y devuelve { token, usuario }
  @Throttle(LIMITE_AUTH)
  @Post('registro')
  registro(@Body() dto: RegistroDto) {
    return this.auth.registrar(dto);
  }

  // POST /api/auth/login  -> valida credenciales y devuelve { token, usuario }
  @Throttle(LIMITE_AUTH)
  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }

  // GET /api/auth/perfil  -> ruta protegida; devuelve el usuario del token
  @UseGuards(JwtGuard)
  @Get('perfil')
  perfil(@Req() req: any) {
    return this.auth.perfil(req.usuario.sub);
  }
}
