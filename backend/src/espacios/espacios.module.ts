import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EspaciosController } from './espacios.controller';
import { EspaciosService } from './espacios.service';
import { YieldPricingService } from './yield-pricing.service';
import { Espacio, Reserva } from './modelos';
import { AuthModule } from '../auth/auth.module';

@Module({
  // Registra los repositorios de Espacio y Reserva, e importa AuthModule
  // para poder proteger rutas con JwtGuard.
  imports: [TypeOrmModule.forFeature([Espacio, Reserva]), AuthModule],
  controllers: [EspaciosController],
  providers: [EspaciosService, YieldPricingService],
})
export class EspaciosModule {}
