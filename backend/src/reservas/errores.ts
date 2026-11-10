// T011 · Excepciones de negocio → códigos HTTP del contrato (contracts/api-reservas.yaml).
import { HttpException, HttpStatus } from '@nestjs/common';
import type { Tarifario } from '../precios/motor-precios.service';

export class ErrorNegocio extends HttpException {
  constructor(status: number, codigo: string, message: string, extra: Record<string, unknown> = {}) {
    super({ statusCode: status, codigo, message, ...extra }, status);
  }
}

/** Datos de la solicitud mal formados (espacio, tarifa, medio de pago). */
export class DatosInvalidos extends ErrorNegocio {
  constructor(message: string) {
    super(HttpStatus.BAD_REQUEST, 'DATOS_INVALIDOS', message);
  }
}

/** Curso 2a: fecha u hora pasada o con formato inválido. */
export class FechaInvalida extends ErrorNegocio {
  constructor(message = 'La fecha ya pasó. Elige otra fecha.') {
    super(HttpStatus.BAD_REQUEST, 'FECHA_INVALIDA', message);
  }
}

/** Curso 7a (aviso E02): la tarifa recalculada no coincide con la mostrada. */
export class TarifaActualizada extends ErrorNegocio {
  constructor(precioAnterior: number, t: Tarifario) {
    super(HttpStatus.CONFLICT, 'TARIFA_ACTUALIZADA', 'La tarifa de esta franja se actualizó.', {
      precioAnterior,
      precio: t.tarifaFinal,
      ocupacionPct: t.ocupacionPct,
      antelacionHoras: t.antelacionHoras,
      desglose: t,
    });
  }
}

/** Curso 7b (aviso E01): otra reserva activa ya ocupa la franja. */
export class FranjaTomada extends ErrorNegocio {
  constructor() {
    super(HttpStatus.CONFLICT, 'FRANJA_TOMADA', 'Esa franja ya fue reservada por otro cliente. Elige otra.');
  }
}

/** Curso 10a (aviso E03): la pasarela rechazó o no respondió. */
export class PagoRechazado extends ErrorNegocio {
  constructor(motivo: string) {
    super(HttpStatus.PAYMENT_REQUIRED, 'PAGO_RECHAZADO', motivo);
  }
}

/** Curso 10b (aviso E04): venció el plazo de 10 minutos. */
export class ReservaVencida extends ErrorNegocio {
  constructor() {
    super(HttpStatus.GONE, 'RESERVA_VENCIDA', 'Se agotó el tiempo para pagar. La franja fue liberada.');
  }
}

/** Transición no permitida por la máquina de estados de Reserva. */
export class TransicionInvalida extends ErrorNegocio {
  constructor(message: string) {
    super(HttpStatus.CONFLICT, 'TRANSICION_INVALIDA', message);
  }
}
