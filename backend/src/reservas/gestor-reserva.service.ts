// T015, T019, T025, T030 · GestorReserva (servicio de aplicación del diagrama de clases ICONIX).
// Orquesta las tres secuencias de CU-01: disponibilidad, reserva pendiente y pago; y libera vencidas.

import { ForbiddenException, Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, In, LessThan, Repository } from 'typeorm';
import { esConflictoConcurrencia, esDuplicado } from '../comun/base-datos';
import { RELOJ, Reloj, fechaISO, inicioFranja } from '../comun/reloj';
import { EspaciosService } from '../espacios/espacios.service';
import { Espacio } from '../espacios/espacio.entity';
import { FRANJAS_POR_DIA, HORA_APERTURA, HORA_CIERRE, MotorPrecios } from '../precios/motor-precios.service';
import {
  IPasarelaPago, MEDIOS_PAGO, MedioPago, PASARELA_PAGO, detalleMedio, tokenCorrespondeA, ultimos4DelToken,
} from '../pagos/pasarela-pago';
import { ESTADOS_ACTIVOS, Reserva } from './entidades/reserva.entity';
import { Pago } from './entidades/pago.entity';
import { Comprobante } from './entidades/comprobante.entity';
import {
  DatosInvalidos, FechaInvalida, FranjaTomada, PagoRechazado, ReservaVencida, TarifaActualizada, TransicionInvalida,
} from './errores';

export interface CrearReservaDto {
  espacioId: number;
  fecha: string;
  hora: number;
  tarifaMostrada?: number;
  cliente?: string;
}

export interface PagarDto {
  medio?: string;
  tokenPago: string;
}


@Injectable()
export class GestorReserva {
  private readonly log = new Logger('GestorReserva');

  constructor(
    @InjectRepository(Reserva) private readonly reservas: Repository<Reserva>,
    @InjectRepository(Pago) private readonly pagos: Repository<Pago>,
    @InjectRepository(Comprobante) private readonly comprobantes: Repository<Comprobante>,
    private readonly espacios: EspaciosService,
    private readonly motor: MotorPrecios,
    private readonly dataSource: DataSource,
    @Inject(PASARELA_PAGO) private readonly pasarela: IPasarelaPago,
    @Inject(RELOJ) private readonly reloj: Reloj,
  ) {}

  // ------------------------------------------------------------------ Secuencia 1 (pasos 1–3)
  private validarFecha(fecha: string): void {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha || '')) throw new FechaInvalida('La fecha debe tener el formato AAAA-MM-DD.');
    const [y, mo, d] = fecha.split('-').map(Number);
    const real = new Date(y, mo - 1, d);
    if (real.getFullYear() !== y || real.getMonth() !== mo - 1 || real.getDate() !== d) {
      throw new FechaInvalida('Esa fecha no existe en el calendario.');
    }
    if (fecha < fechaISO(this.reloj.ahora())) throw new FechaInvalida(); // curso 2a
  }

  private async contarActivas(m: EntityManager | Repository<Reserva>, espacioId: number, fecha: string) {
    const where = { espacioId, fecha, estado: In(ESTADOS_ACTIVOS) };
    return m instanceof Repository ? m.find({ where }) : m.find(Reserva, { where });
  }

  async consultarDisponibilidad(espacioId: number, fecha: string) {
    this.validarFecha(fecha);
    const espacio = await this.espacios.obtener(espacioId);
    const regla = await this.espacios.reglaVigente(espacioId);
    const activas = await this.contarActivas(this.reservas, espacioId, fecha);
    const ocupadas = new Set(activas.map((r) => r.hora));
    const ocupacionPct = MotorPrecios.ocupacionPct(activas.length);
    const ahora = this.reloj.ahora();

    const franjas = [];
    for (let hora = HORA_APERTURA; hora < HORA_CIERRE; hora++) {
      const t = this.motor.calcularTarifa(regla, fecha, hora, ocupacionPct, ahora);
      const pasada = inicioFranja(fecha, hora).getTime() <= ahora.getTime();
      franjas.push({
        hora,
        precio: t.tarifaFinal,
        categoria: t.categoria,
        factor: t.factorTotal,
        disponible: !ocupadas.has(hora) && !pasada,
        pasada, // la interfaz la muestra como «Ya pasó», no como «Reservado»
        desglose: t,
      });
    }
    return {
      espacio,
      fecha,
      ocupacionPct,
      antelacionHoras: MotorPrecios.horasDeAntelacion(fecha, HORA_APERTURA, ahora),
      libres: franjas.filter((f) => f.disponible).length,
      franjas,
    };
  }

  // ------------------------------------------------------------------ Secuencia 2 (pasos 4–8)
  async reservar(usuarioId: number, entrada: CrearReservaDto) {
    const espacioId = Number(entrada?.espacioId);
    if (!Number.isInteger(espacioId) || espacioId <= 0) throw new DatosInvalidos('Indica el espacio que quieres reservar.');
    if (entrada.tarifaMostrada != null && !Number.isFinite(Number(entrada.tarifaMostrada))) {
      throw new DatosInvalidos('La tarifa mostrada no es un número válido.');
    }
    const dto = { ...entrada, espacioId };
    this.validarFecha(dto.fecha);
    const hora = Number(dto.hora);
    if (!Number.isInteger(hora) || hora < HORA_APERTURA || hora >= HORA_CIERRE) {
      throw new FechaInvalida(`La hora debe estar entre ${HORA_APERTURA}:00 y ${HORA_CIERRE - 1}:00.`);
    }
    if (inicioFranja(dto.fecha, hora).getTime() <= this.reloj.ahora().getTime()) {
      throw new FechaInvalida('Esa franja ya empezó. Elige una hora posterior.');
    }
    const espacio = await this.espacios.obtener(dto.espacioId);
    const regla = await this.espacios.reglaVigente(dto.espacioId);

    for (let intento = 1; ; intento++) {
      try {
        const reserva = await this.dataSource.transaction('SERIALIZABLE', async (m) => {
          const activas = await this.contarActivas(m, dto.espacioId, dto.fecha);
          if (activas.some((r) => r.hora === hora)) throw new FranjaTomada();
          const ahora = this.reloj.ahora();
          const ocupacion = MotorPrecios.ocupacionPct(activas.length);
          const t = this.motor.calcularTarifa(regla, dto.fecha, hora, ocupacion, ahora);
          // RF-05 · curso 7a: la tarifa cambió entre la grilla y la confirmación
          if (dto.tarifaMostrada != null && Math.abs(t.tarifaFinal - Number(dto.tarifaMostrada)) >= 0.005) {
            throw new TarifaActualizada(Number(dto.tarifaMostrada), t);
          }
          const nueva = Reserva.crear({
            usuarioId, cliente: (dto.cliente || '').trim() || 'Cliente', espacioId: dto.espacioId,
            fecha: dto.fecha, hora, tarifario: t, ahora,
          });
          return m.save(nueva); // el índice único filtrado es la última barrera (RN-04)
        });
        return this.vistaPendiente(reserva, espacio);
      } catch (e: any) {
        if (esDuplicado(e)) throw new FranjaTomada(); // curso 7b
        if (esConflictoConcurrencia(e) && intento < 4) continue; // otra transacción ganó: se reintenta
        if (esConflictoConcurrencia(e)) throw new FranjaTomada();
        throw e;
      }
    }
  }

  private vistaPendiente(r: Reserva, espacio?: Espacio) {
    return {
      id: r.id,
      codigo: r.codigo,
      estado: r.estado,
      espacio: espacio?.nombre,
      fecha: r.fecha,
      hora: r.hora,
      precio: r.precio,
      desglose: r.tarifario,
      fechaLimitePago: r.fechaLimitePago,
      segundosRestantes: r.segundosRestantes(this.reloj.ahora()),
    };
  }

  private async obtenerPropia(usuarioId: number, id: number): Promise<Reserva> {
    const r = await this.reservas.findOne({ where: { id } });
    if (!r) throw new NotFoundException('Reserva no encontrada.');
    if (r.usuarioId !== usuarioId) throw new ForbiddenException('Esa reserva pertenece a otra cuenta.'); // FR-012
    return r;
  }

  // ------------------------------------------------------------------ Secuencia 3 (pasos 9–12)
  async pagar(usuarioId: number, id: number, entrada: PagarDto) {
    // FR-007: se paga con tarjeta (crédito o débito) o con Yape/Plin; el token debe ser del medio elegido.
    const medio = (entrada.medio ?? 'tarjeta') as MedioPago;
    if (!MEDIOS_PAGO.includes(medio)) {
      throw new DatosInvalidos('Medio de pago no admitido. Paga con tarjeta o con Yape/Plin.');
    }
    if (!tokenCorrespondeA(medio, entrada.tokenPago)) {
      throw new PagoRechazado('Los datos de pago no corresponden al medio elegido. Vuelve a ingresarlos.');
    }
    const dto = { ...entrada, medio };
    const reserva = await this.obtenerPropia(usuarioId, id);
    if (reserva.estado !== 'pendiente') {
      throw new TransicionInvalida(`La reserva ${reserva.codigo} ya está ${reserva.estado}.`);
    }
    if (reserva.estaVencida(this.reloj.ahora())) {
      // curso 10b: el Cliente intenta pagar fuera de plazo
      await this.reservas.update({ id, estado: 'pendiente' }, { estado: 'cancelada', motivoCancelacion: 'vencida' });
      throw new ReservaVencida();
    }

    const ultimos4 = ultimos4DelToken(dto.tokenPago);
    const resultado = await this.pasarela.cobrar(reserva.precio, reserva.codigo, dto.tokenPago);

    if (!resultado.aprobado) {
      // curso 10a: se registra el intento y la reserva sigue PENDIENTE
      await this.pagos.save(this.pagos.create({
        reservaId: id, monto: reserva.precio, medio: dto.medio || 'tarjeta', ultimos4,
        referenciaPasarela: null, estado: 'rechazado', motivoRechazo: resultado.motivo, fechaPago: this.reloj.ahora(),
      }));
      throw new PagoRechazado(resultado.motivo || 'El pago fue rechazado.');
    }

    try {
      return await this.dataSource.transaction(async (m) => {
        // Bloquea la fila: el temporizador no puede cancelarla mientras se confirma.
        const r = await m.findOne(Reserva, { where: { id }, lock: { mode: 'pessimistic_write' } });
        const ahora = this.reloj.ahora();
        if (r.estado === 'confirmada') throw new TransicionInvalida('Esta reserva ya fue pagada.'); // doble clic en «Pagar»
        if (r.estaVencida(ahora)) throw new ReservaVencida();
        if (r.estado !== 'pendiente') throw new ReservaVencida(); // el temporizador ya la canceló
        r.confirmar();
        await m.save(r);
        await m.save(m.create(Pago, {
          reservaId: id, monto: r.precio, medio: dto.medio || 'tarjeta', ultimos4,
          referenciaPasarela: resultado.nroOperacion, estado: 'aprobado', motivoRechazo: null, fechaPago: ahora,
        }));
        const comprobante = await m.save(m.create(Comprobante, {
          numero: Comprobante.numeroPara(r.id), reservaId: r.id, fechaEmision: ahora,
          montoTotal: r.precio, nroOperacion: resultado.nroOperacion,
        }));
        return {
          id: r.id,
          codigo: r.codigo,
          estado: r.estado,
          nroOperacion: resultado.nroOperacion,
          medio: dto.medio || 'tarjeta',
          detalle: detalleMedio(dto.medio, ultimos4),
          comprobante: { numero: comprobante.numero, fechaEmision: comprobante.fechaEmision },
        };
      });
    } catch (e) {
      // Cobro aprobado pero la reserva ya no estaba pendiente: se anula el cobro (caso límite de spec.md).
      if (e instanceof ReservaVencida) {
        await this.pasarela.anular(resultado.nroOperacion);
        await this.reservas.update({ id, estado: 'pendiente' }, { estado: 'cancelada', motivoCancelacion: 'vencida' });
      } else if (e instanceof TransicionInvalida) {
        await this.pasarela.anular(resultado.nroOperacion); // segundo cobro del doble clic: se anula
      }
      throw e;
    }
  }

  // ------------------------------------------------------------------ Cursos 9a y 10b
  async cancelar(usuarioId: number, id: number) {
    const r = await this.obtenerPropia(usuarioId, id);
    r.cancelar('desistida');
    await this.reservas.save(r);
    return { id: r.id, codigo: r.codigo, estado: r.estado, motivoCancelacion: r.motivoCancelacion };
  }

  /** Llamado por TemporizadorExpiracion. Idempotente: puede correr en varias instancias a la vez. */
  async liberarReservasVencidas(): Promise<number> {
    const res = await this.reservas.update(
      { estado: 'pendiente', fechaLimitePago: LessThan(this.reloj.ahora()) },
      { estado: 'cancelada', motivoCancelacion: 'vencida' },
    );
    const n = res.affected ?? 0;
    if (n) this.log.log(`Liberadas ${n} reserva(s) vencida(s)`);
    return n;
  }

  // ------------------------------------------------------------------ Consultas
  async datosComprobante(usuarioId: number, id: number) {
    const r = await this.obtenerPropia(usuarioId, id);
    if (r.estado !== 'confirmada') throw new TransicionInvalida('La reserva no está confirmada; no tiene comprobante.');
    const comprobante = await this.comprobantes.findOne({ where: { reservaId: id } });
    const pago = await this.pagos.findOne({ where: { reservaId: id, estado: 'aprobado' } });
    const espacio = await this.espacios.obtener(r.espacioId);
    return { reserva: r, comprobante, pago, espacio };
  }

  async listarMias(usuarioId: number) {
    const ahora = this.reloj.ahora();
    const filas = await this.reservas.find({ where: { usuarioId }, order: { fecha: 'DESC', hora: 'DESC' } });
    const espacios = new Map((await this.espacios.listar()).map((e) => [e.id, e]));
    const comps = filas.length
      ? await this.comprobantes.find({ where: { reservaId: In(filas.map((f) => f.id)) } })
      : [];
    const compPorReserva = new Map(comps.map((c) => [c.reservaId, c.numero]));
    return filas.map((r) => ({
      id: r.id,
      codigo: r.codigo,
      espacio: espacios.get(r.espacioId)?.nombre,
      tipo: espacios.get(r.espacioId)?.tipo,
      fecha: r.fecha,
      hora: r.hora,
      precio: r.precio,
      estado: r.estado,
      motivoCancelacion: r.motivoCancelacion,
      segundosRestantes: r.segundosRestantes(ahora),
      comprobante: compPorReserva.get(r.id) ?? null,
    }));
  }

  async listarTodas() {
    return this.reservas.find({ order: { id: 'DESC' }, take: 200 });
  }

  static get franjasPorDia() {
    return FRANJAS_POR_DIA;
  }
}
