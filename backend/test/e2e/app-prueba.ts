// Utilidades e2e: levanta la API completa contra la base de PRUEBAS con un reloj controlable.
import * as dotenv from 'dotenv';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { RELOJ, Reloj, fechaISO } from '../../src/comun/reloj';

dotenv.config({ quiet: true } as any);
process.env.DB_NAME = process.env.DB_NAME_TEST || 'espacioscloud_test';
process.env.DB_DROP_SCHEMA = 'true'; // cada archivo de pruebas empieza con una base limpia

export class RelojFalso implements Reloj {
  private t = new Date();
  ahora(): Date {
    return new Date(this.t);
  }
  avanzarMinutos(min: number) {
    this.t = new Date(this.t.getTime() + min * 60_000);
  }
}

export interface Contexto {
  app: INestApplication;
  reloj: RelojFalso;
  http: () => ReturnType<typeof request>;
}

export async function crearApp(): Promise<Contexto> {
  const { AppModule } = await import('../../src/app.module');
  const reloj = new RelojFalso();
  const modulo = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(RELOJ)
    .useValue(reloj)
    .compile();
  const app = modulo.createNestApplication({ logger: ['error'] });
  app.setGlobalPrefix('api');
  await app.listen(0); // un solo servidor por archivo de pruebas
  const url = await app.getUrl();
  return { app, reloj, http: () => request(url) };
}

let n = 0;
/** Registra un cliente nuevo y devuelve su token JWT. */
export async function nuevoCliente(ctx: Contexto, nombre = 'Cliente'): Promise<string> {
  n += 1;
  const res = await ctx
    .http()
    .post('/api/auth/registro')
    .send({ nombre: `${nombre} ${n}`, email: `cliente${n}.${Date.now()}@prueba.pe`, password: 'secreto123' })
    .expect(201);
  return res.body.token;
}

export const fechaFutura = (dias = 3) => fechaISO(new Date(Date.now() + dias * 86_400_000));
export const tarjeta = {
  aprobada: 'tkn_test_1111_e2e01',
  rechazada: 'tkn_test_0002_e2e02',
  sinRespuesta: 'tkn_test_0119_e2e03',
};
/** Tokens de Yape/Plin en sandbox: los 4 dígitos son el final del celular (0002 = saldo insuficiente). */
export const yape = {
  aprobado: 'tkn_yape_5678_e2e04',
  rechazado: 'tkn_yape_0002_e2e05',
};

/** Precio que la grilla muestra para una franja. */
export async function precioEnGrilla(ctx: Contexto, espacioId: number, fecha: string, hora: number) {
  const r = await ctx.http().get(`/api/espacios/${espacioId}/disponibilidad?fecha=${fecha}`).expect(200);
  return r.body.franjas.find((f: any) => f.hora === hora);
}
