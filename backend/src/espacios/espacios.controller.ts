import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Query,
  Body,
  Req,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { EspaciosService } from './espacios.service';
import { CrearReservaDto } from './modelos';
import { JwtGuard } from '../auth/jwt.guard';

@Controller()
export class EspaciosController {
  constructor(private readonly servicio: EspaciosService) {}

  // GET /api/espacios
  @Get('espacios')
  listar() {
    return this.servicio.listarEspacios();
  }

  // GET /api/espacios/:id/disponibilidad?fecha=YYYY-MM-DD
  @Get('espacios/:id/disponibilidad')
  disponibilidad(
    @Param('id', ParseIntPipe) id: number,
    @Query('fecha') fecha: string,
  ) {
    const dia = fecha || new Date().toISOString().slice(0, 10);
    return this.servicio.disponibilidad(id, dia);
  }

  // POST /api/reservas  (requiere sesión: la reserva queda a nombre del usuario del token)
  @UseGuards(JwtGuard)
  @Post('reservas')
  reservar(@Req() req: any, @Body() dto: CrearReservaDto) {
    return this.servicio.crearReserva(req.usuario.sub, dto);
  }

  // GET /api/reservas/mias  (solo las reservas del usuario autenticado)
  @UseGuards(JwtGuard)
  @Get('reservas/mias')
  mias(@Req() req: any) {
    return this.servicio.listarMias(req.usuario.sub);
  }

  // PATCH /api/reservas/:id/cancelar  (solo el dueño puede cancelar la suya)
  @UseGuards(JwtGuard)
  @Patch('reservas/:id/cancelar')
  cancelar(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    return this.servicio.cancelarReserva(req.usuario.sub, id);
  }

  // GET /api/reservas  (listado general, p. ej. para administración)
  @Get('reservas')
  reservas() {
    return this.servicio.listarReservas();
  }
}
