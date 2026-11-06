import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Espacio } from './espacio.entity';
import { EspaciosService } from './espacios.service';
import { ReglaPrecio } from '../precios/regla-precio.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Espacio, ReglaPrecio])],
  providers: [EspaciosService],
  exports: [EspaciosService],
})
export class EspaciosModule {}
