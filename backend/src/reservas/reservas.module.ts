import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { EspaciosModule } from '../espacios/espacios.module';
import { MotorPrecios } from '../precios/motor-precios.service';
import { PASARELA_PAGO } from '../pagos/pasarela-pago';
import { PasarelaPagoAdapter } from '../pagos/pasarela-pago.adapter';
import { RELOJ, RelojSistema } from '../comun/reloj';
import { Reserva } from './entidades/reserva.entity';
import { Pago } from './entidades/pago.entity';
import { Comprobante } from './entidades/comprobante.entity';
import { GestorReserva } from './gestor-reserva.service';
import { ReservaController } from './reserva.controller';
import { TemporizadorExpiracion } from './temporizador-expiracion.service';
import { ComprobantePdfService } from './comprobante-pdf.service';

@Module({
  imports: [TypeOrmModule.forFeature([Reserva, Pago, Comprobante]), AuthModule, EspaciosModule],
  controllers: [ReservaController],
  providers: [
    GestorReserva,
    MotorPrecios,
    TemporizadorExpiracion,
    ComprobantePdfService,
    { provide: PASARELA_PAGO, useClass: PasarelaPagoAdapter },
    { provide: RELOJ, useClass: RelojSistema },
  ],
  exports: [GestorReserva],
})
export class ReservasModule {}
