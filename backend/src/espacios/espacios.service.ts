// T012 · Espacios y reglas de precio vigentes (ReglaPrecioDAO.buscarVigente del diseño).
import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Espacio } from './espacio.entity';
import { ReglaPrecio } from '../precios/regla-precio.entity';

@Injectable()
export class EspaciosService implements OnModuleInit {
  constructor(
    @InjectRepository(Espacio) private readonly espaciosRepo: Repository<Espacio>,
    @InjectRepository(ReglaPrecio) private readonly reglasRepo: Repository<ReglaPrecio>,
  ) {}

  /** Siembra las canchas del local y una ReglaPrecio vigente por cancha (solo la primera vez). */
  async onModuleInit(): Promise<void> {
    if ((await this.espaciosRepo.count()) === 0) {
      await this.espaciosRepo.save([
        { nombre: 'Cancha Sintética A', tipo: 'Fútbol 7', tarifaBase: 80, aforo: 14 },
        { nombre: 'Cancha Sintética B', tipo: 'Fútbol 5', tarifaBase: 60, aforo: 10 },
        { nombre: 'Cancha Sintética C', tipo: 'Fútbol 8', tarifaBase: 95, aforo: 16 },
      ]);
    }
    for (const e of await this.espaciosRepo.find()) {
      const existe = await this.reglasRepo.findOne({ where: { espacioId: e.id, vigente: true } });
      if (!existe) {
        await this.reglasRepo.save(this.reglasRepo.create({ espacioId: e.id, tarifaBase: e.tarifaBase }));
      }
    }
  }

  listar(): Promise<Espacio[]> {
    return this.espaciosRepo.find({ order: { id: 'ASC' } });
  }

  async obtener(id: number): Promise<Espacio> {
    const espacio = await this.espaciosRepo.findOne({ where: { id } });
    if (!espacio) throw new NotFoundException(`Espacio ${id} no encontrado`);
    return espacio;
  }

  async reglaVigente(espacioId: number): Promise<ReglaPrecio> {
    const regla = await this.reglasRepo.findOne({ where: { espacioId, vigente: true }, order: { id: 'DESC' } });
    if (!regla) throw new NotFoundException(`El espacio ${espacioId} no tiene una regla de precio vigente`);
    return regla;
  }
}
