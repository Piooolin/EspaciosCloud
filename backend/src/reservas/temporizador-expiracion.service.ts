// T031 · TemporizadorExpiracion (control «Controlar vencimiento» de la robustez; intervaloSeg = 60).
import { Injectable } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';
import { GestorReserva } from './gestor-reserva.service';

export const INTERVALO_SEG = 60;

@Injectable()
export class TemporizadorExpiracion {
  constructor(private readonly gestor: GestorReserva) {}

  @Interval('vencimientos', INTERVALO_SEG * 1000)
  async ejecutar(): Promise<number> {
    return this.gestor.liberarReservasVencidas();
  }
}
