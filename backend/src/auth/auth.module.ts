import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Usuario } from './usuario.entity';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtGuard } from './jwt.guard';

@Module({
  imports: [
    TypeOrmModule.forFeature([Usuario]),
    // Firma de tokens JWT; el secreto se lee del .env (JWT_SECRET).
    // T043 · En producción es obligatorio: un secreto conocido permitiría fabricar tokens.
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret:
          config.get<string>('NODE_ENV') === 'production'
            ? config.getOrThrow<string>('JWT_SECRET')
            : config.get<string>('JWT_SECRET', 'yield-dev-secret'),
        signOptions: { expiresIn: '8h' },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtGuard],
  // Se exportan para que otros módulos (p. ej. EspaciosModule) protejan sus rutas.
  exports: [JwtGuard, JwtModule],
})
export class AuthModule {}
