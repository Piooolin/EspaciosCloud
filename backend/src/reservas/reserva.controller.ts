// T016, T020, T027, T032 · ReservaController (clase «control» de la vista Controlador de ICONIX).
// Solo valida el formato y delega en GestorReserva (principio VI).

import {
  Body, Controller, ForbiddenException, Get, HttpCode, Param, ParseIntPipe, Patch, Post, Query, Req, Res, UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { JwtGuard } from '../auth/jwt.guard';
import { EspaciosService } from '../espacios/espacios.service';
import { CrearReservaDto, GestorReserva, PagarDto } from './gestor-reserva.service';
import { ComprobantePdfService } from './comprobante-pdf.service';
import { PagoRechazado } from './errores';

@Controller()
export class ReservaController {
  constructor(
    private readonly gestor: GestorReserva,
    private readonly espacios: EspaciosService,
    private readonly pdf: ComprobantePdfService,
  ) {}

  // GET /api/espacios
  @Get('espacios')
  listarEspacios() {
    return this.espacios.listar();
  }

  // GET /api/espacios/:id/disponibilidad?fecha=YYYY-MM-DD   (secuencia 1)
  @Get('espacios/:id/disponibilidad')
  consultarDisponibilidad(@Param('id', ParseIntPipe) id: number, @Query('fecha') fecha: string) {
    return this.gestor.consultarDisponibilidad(id, fecha);
  }

  // POST /api/reservas   (secuencia 2)
  @UseGuards(JwtGuard)
  @Post('reservas')
  crearReserva(@Req() req: any, @Body() dto: CrearReservaDto) {
    return this.gestor.reservar(req.usuario.sub, { ...dto, cliente: dto.cliente || req.usuario.email });
  }

  // POST /api/reservas/:id/pagar   (secuencia 3)
  @UseGuards(JwtGuard)
  @Post('reservas/:id/pagar')
  @HttpCode(200)
  pagarReserva(@Req() req: any, @Param('id', ParseIntPipe) id: number, @Body() dto: PagarDto) {
    if (!dto?.tokenPago) throw new PagoRechazado('Falta el token de pago.');
    return this.gestor.pagar(req.usuario.sub, id, dto);
  }

  // PATCH /api/reservas/:id/cancelar   (curso 9a)
  @UseGuards(JwtGuard)
  @Patch('reservas/:id/cancelar')
  cancelarReserva(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    return this.gestor.cancelar(req.usuario.sub, id);
  }

  // GET /api/reservas/:id/comprobante   (paso 12: descarga en PDF)
  @UseGuards(JwtGuard)
  @Get('reservas/:id/comprobante')
  async descargarComprobante(@Req() req: any, @Param('id', ParseIntPipe) id: number, @Res() res: Response) {
    const datos = await this.gestor.datosComprobante(req.usuario.sub, id);
    const buffer = await this.pdf.generar(datos);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="comprobante-${datos.reserva.codigo}.pdf"`,
      'Content-Length': buffer.length,
    });
    res.end(buffer);
  }

  // GET /api/reservas/mias
  @UseGuards(JwtGuard)
  @Get('reservas/mias')
  mias(@Req() req: any) {
    return this.gestor.listarMias(req.usuario.sub);
  }

  // GET /api/reservas   (listado general: solo administración, RN-08)
  @UseGuards(JwtGuard)
  @Get('reservas')
  todas(@Req() req: any) {
    if (req.usuario?.rol !== 'admin') throw new ForbiddenException('Solo el administrador puede ver todas las reservas.');
    return this.gestor.listarTodas();
  }
}
