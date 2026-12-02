// Pruebas de regresión de los errores encontrados en las pruebas exploratorias (2026-11-10).
import { Contexto, crearApp, fechaFutura, nuevoCliente, tarjeta } from './app-prueba';

describe('Validaciones y casos límite de la API', () => {
  let ctx: Contexto;
  let token: string;
  beforeAll(async () => {
    ctx = await crearApp();
    token = await nuevoCliente(ctx, 'Exploratorio');
  });
  afterAll(async () => ctx.app.close());
  const auth = () => ({ Authorization: `Bearer ${token}` });
  const fecha = fechaFutura(8);

  it('reservar sin espacioId responde 400 DATOS_INVALIDOS (antes: 500)', async () => {
    const r = await ctx.http().post('/api/reservas').set(auth()).send({ fecha, hora: 10 }).expect(400);
    expect(r.body.codigo).toBe('DATOS_INVALIDOS');
  });

  it('una tarifaMostrada no numérica se rechaza (antes: se ignoraba)', async () => {
    const r = await ctx.http().post('/api/reservas').set(auth())
      .send({ espacioId: 1, fecha, hora: 11, tarifaMostrada: 'abc' }).expect(400);
    expect(r.body.codigo).toBe('DATOS_INVALIDOS');
  });

  it('una fecha inexistente (31 de febrero) se informa como tal', async () => {
    const anio = new Date().getFullYear() + 1;
    const r = await ctx.http().get(`/api/espacios/1/disponibilidad?fecha=${anio}-02-31`).expect(400);
    expect(r.body.message).toMatch(/no existe/);
  });

  it('solo se aceptan tarjeta y Yape/Plin como medios de pago (FR-007)', async () => {
    const res = await ctx.http().post('/api/reservas').set(auth()).send({ espacioId: 2, fecha, hora: 12 }).expect(201);
    const r = await ctx.http().post(`/api/reservas/${res.body.id}/pagar`).set(auth())
      .send({ medio: 'pagoefectivo', tokenPago: tarjeta.aprobada }).expect(400);
    expect(r.body.codigo).toBe('DATOS_INVALIDOS');
  });

  it('doble clic en «Pagar»: un pago confirma y el otro responde «ya fue pagada» (antes: «se agotó el tiempo»)', async () => {
    const res = await ctx.http().post('/api/reservas').set(auth()).send({ espacioId: 2, fecha, hora: 13 }).expect(201);
    const [a, b] = await Promise.all([1, 2].map(() =>
      ctx.http().post(`/api/reservas/${res.body.id}/pagar`).set(auth()).send({ tokenPago: tarjeta.aprobada })));
    expect([a.status, b.status].sort()).toEqual([200, 409]);
    const rechazo = a.status === 409 ? a : b;
    expect(rechazo.body.codigo).toBe('TRANSICION_INVALIDA');
    expect(rechazo.body.message).toMatch(/pagad|confirmada/);
  });

  it('un cliente no puede ver el listado general de reservas (solo administración)', async () => {
    await ctx.http().get('/api/reservas').set(auth()).expect(403);
  });

  it('las franjas de hoy que ya empezaron vienen marcadas como pasadas', async () => {
    const p2 = (n: number) => String(n).padStart(2, '0');
    const h = ctx.reloj.ahora();
    const hoy = `${h.getFullYear()}-${p2(h.getMonth() + 1)}-${p2(h.getDate())}`;
    const r = await ctx.http().get(`/api/espacios/1/disponibilidad?fecha=${hoy}`).expect(200);
    for (const f of r.body.franjas) {
      expect(f.pasada).toBe(f.hora <= h.getHours());
      if (f.pasada) expect(f.disponible).toBe(false);
    }
  });

  it('un registro que pide rol admin crea una cuenta de cliente (FR-013)', async () => {
    const r = await ctx.http().post('/api/auth/registro')
      .send({ nombre: 'Intruso', email: `intruso.${Date.now()}@prueba.pe`, password: 'secreto123', rol: 'admin' })
      .expect(201);
    expect(r.body.usuario.rol).toBe('cliente');
    await ctx.http().get('/api/reservas').set({ Authorization: `Bearer ${r.body.token}` }).expect(403);
  });
});
