import {
  Injectable,
  ConflictException,
  NotFoundException,
  ForbiddenException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { YieldPricingService, ResultadoTarifa } from './yield-pricing.service';
import { Espacio, Reserva, CrearReservaDto } from './modelos';

const HORA_INICIO = 8;
const HORA_FIN = 22; // exclusivo -> 8..21

// Códigos de error de SQL Server al violar una restricción UNIQUE:
//   2627 = violación de restricción PRIMARY KEY/UNIQUE, 2601 = índice único duplicado.
const ERRORES_DUPLICADO = [2627, 2601];

@Injectable()
export class EspaciosService implements OnModuleInit {
  constructor(
    @InjectRepository(Espacio)
    private readonly espaciosRepo: Repository<Espacio>,
    @InjectRepository(Reserva)
    private readonly reservasRepo: Repository<Reserva>,
    private readonly dataSource: DataSource,
    private readonly pricing: YieldPricingService,
  ) {}

  /**
   * Siembra los espacios la primera vez que arranca (cuando la tabla está vacía).
   * Esta instancia de la plataforma está configurada para un proveedor de
   * CANCHAS SINTÉTICAS. Todos los espacios son canchas; varían por formato.
   */
  async onModuleInit(): Promise<void> {
    const total = await this.espaciosRepo.count();
    if (total === 0) {
      await this.espaciosRepo.save([
        { nombre: 'Cancha Sintética A', tipo: 'Fútbol 7', tarifaBase: 80, aforo: 14 },
        { nombre: 'Cancha Sintética B', tipo: 'Fútbol 5', tarifaBase: 60, aforo: 10 },
        { nombre: 'Cancha Sintética C', tipo: 'Fútbol 8', tarifaBase: 95, aforo: 16 },
      ]);
    }
  }

  listarEspacios(): Promise<Espacio[]> {
    return this.espaciosRepo.find({ order: { id: 'ASC' } });
  }

  async obtenerEspacio(id: number): Promise<Espacio> {
    const espacio = await this.espaciosRepo.findOne({ where: { id } });
    if (!espacio) throw new NotFoundException(`Espacio ${id} no encontrado`);
    return espacio;
  }

  // Calcula cuántas horas faltan desde ahora hasta el inicio de la fecha indicada.
  private calcularAntelacionHoras(fecha: string): number {
    const objetivo = new Date(`${fecha}T${String(HORA_INICIO).padStart(2, '0')}:00:00`);
    const ahora = new Date();
    const horas = (objetivo.getTime() - ahora.getTime()) / (1000 * 60 * 60);
    return horas > 0 ? horas : 0;
  }

  // Porcentaje de ocupación del día a partir de las franjas ya reservadas.
  private calcularOcupacionPct(reservasDelDia: number): number {
    return Math.round((reservasDelDia / (HORA_FIN - HORA_INICIO)) * 100);
  }

  /**
   * Devuelve el tarifario del día con el estado (disponible / reservado) de cada franja.
   * Solo las reservas ACTIVAS (confirmadas) ocupan una franja.
   */
  async disponibilidad(espacioId: number, fecha: string) {
    const espacio = await this.obtenerEspacio(espacioId);

    const reservasDelDia = await this.reservasRepo.find({
      where: { espacioId, fecha, estado: 'confirmada' },
    });

    const ocupacionPct = this.calcularOcupacionPct(reservasDelDia.length);
    const antelacionHoras = this.calcularAntelacionHoras(fecha);

    const tarifario: ResultadoTarifa[] = this.pricing.generarTarifarioDia(
      espacio.tarifaBase,
      antelacionHoras,
      ocupacionPct,
      HORA_INICIO,
      HORA_FIN,
    );

    const horasReservadas = reservasDelDia.map((r) => r.hora);
    const franjas = tarifario.map((f) => ({
      ...f,
      disponible: !horasReservadas.includes(f.hora),
    }));

    return {
      espacio,
      fecha,
      ocupacionPct,
      antelacionHoras: Math.round(antelacionHoras),
      franjas,
    };
  }

  /**
   * Crea una reserva A NOMBRE DEL USUARIO autenticado, dentro de una TRANSACCIÓN ACID
   * (aislamiento SERIALIZABLE).
   *
   * Control de concurrencia real de SQL Server: si dos clientes intentan tomar la misma
   * franja en el mismo instante, el índice único filtrado (espacioId + fecha + hora, solo
   * activas) deja pasar solo a uno; el segundo INSERT falla y se traduce a un Error HTTP 409.
   */
  async crearReserva(usuarioId: number, dto: CrearReservaDto): Promise<Reserva> {
    const espacio = await this.obtenerEspacio(dto.espacioId);

    if (dto.hora < HORA_INICIO || dto.hora >= HORA_FIN) {
      throw new ConflictException(`La hora debe estar entre ${HORA_INICIO} y ${HORA_FIN - 1}`);
    }

    return this.dataSource.transaction('SERIALIZABLE', async (manager) => {
      // Recalcula el precio en el momento de reservar (precio en tiempo real)
      const reservasDelDia = await manager.count(Reserva, {
        where: { espacioId: dto.espacioId, fecha: dto.fecha, estado: 'confirmada' },
      });
      const ocupacionPct = this.calcularOcupacionPct(reservasDelDia);
      const antelacionHoras = this.calcularAntelacionHoras(dto.fecha);
      const { precio } = this.pricing.calcularTarifa(
        espacio.tarifaBase,
        antelacionHoras,
        ocupacionPct,
        dto.hora,
      );

      const reserva = manager.create(Reserva, {
        usuarioId,
        espacioId: dto.espacioId,
        fecha: dto.fecha,
        hora: dto.hora,
        precio,
        cliente: dto.cliente || 'Invitado',
        estado: 'confirmada',
      });

      try {
        return await manager.save(reserva);
      } catch (e: any) {
        // El índice único de SQL Server rechazó una franja ya tomada.
        const numero = e?.number ?? e?.driverError?.number;
        if (ERRORES_DUPLICADO.includes(numero)) {
          throw new ConflictException('Esa franja ya fue reservada. Elige otra.');
        }
        throw e;
      }
    });
  }

  /** Reservas del usuario autenticado, con los datos del espacio para mostrarlas. */
  async listarMias(usuarioId: number) {
    const filas = await this.reservasRepo
      .createQueryBuilder('r')
      .innerJoin(Espacio, 'e', 'e.id = r.espacioId')
      .where('r.usuarioId = :usuarioId', { usuarioId })
      .orderBy('r.fecha', 'DESC')
      .addOrderBy('r.hora', 'DESC')
      .select([
        'r.id AS id',
        'e.nombre AS espacio',
        'e.tipo AS tipo',
        'r.fecha AS fecha',
        'r.hora AS hora',
        'r.precio AS precio',
        'r.estado AS estado',
      ])
      .getRawMany();

    // Las consultas crudas devuelven números como texto: los normalizamos.
    return filas.map((f) => ({
      id: Number(f.id),
      espacio: f.espacio,
      tipo: f.tipo,
      fecha: f.fecha,
      hora: Number(f.hora),
      precio: Number(f.precio),
      estado: f.estado,
    }));
  }

  /** Cancela una reserva. Solo el dueño puede cancelar la suya. */
  async cancelarReserva(usuarioId: number, reservaId: number) {
    const reserva = await this.reservasRepo.findOne({ where: { id: reservaId } });
    if (!reserva) throw new NotFoundException('Reserva no encontrada');
    if (reserva.usuarioId !== usuarioId) {
      throw new ForbiddenException('No puedes cancelar una reserva de otra cuenta.');
    }
    if (reserva.estado === 'cancelada') return reserva;
    reserva.estado = 'cancelada';
    return this.reservasRepo.save(reserva);
  }

  listarReservas(): Promise<Reserva[]> {
    return this.reservasRepo.find({ order: { id: 'DESC' } });
  }
}
