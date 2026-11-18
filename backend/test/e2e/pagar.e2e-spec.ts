// T024 · HU3 — Pagar la reserva y obtener el comprobante (CU-01.2).
import { Contexto, crearApp, fechaFutura, nuevoCliente, tarjeta, yape } from './app-prueba';

describe('HU3 · Pagar la reserva y obtener el comprobante (CU-01 pasos 9–12)', () => {
  let ctx: Contexto;
  let token: string;
  beforeAll(async () => {
    ctx = await crearApp();
    token = await nuevoCliente(ctx, 'Pagador');
  });
  afterAll(async () => ctx.app.close());
  const auth = (t = token) => ({ Authorization: `Bearer ${t}` });

  async function reservar(hora: number, espacioId = 1, fecha = fechaFutura(3)) {
    const r = await ctx.http().post('/api/reservas').set(auth()).send({ espacioId, fecha, hora }).expect(201);
    return r.body;
  }

  it('HU3-1: con pago aprobado la reserva queda CONFIRMADA con número de operación y comprobante', async () => {
    const reserva = await reservar(18);
    const r = await ctx.http().post(`/api/reservas/${reserva.id}/pagar`).set(auth())
      .send({ medio: 'tarjeta', tokenPago: tarjeta.aprobada }).expect(200);
    expect(r.body.estado).toBe('confirmada');
    expect(r.body.nroOperacion).toMatch(/^OP-\d+/);
    expect(r.body.comprobante.numero).toBe(`C001-${String(reserva.id).padStart(6, '0')}`);
    const mias = await ctx.http().get('/api/reservas/mias').set(auth()).expect(200);
    const fila = mias.body.find((m: any) => m.id === reserva.id);
    expect(fila.estado).toBe('confirmada');
    expect(fila.comprobante).toBe(r.body.comprobante.numero);
  });

  it('HU3-2: con tarjeta rechazada responde 402 PAGO_RECHAZADO, la reserva sigue PENDIENTE y se puede reintentar (curso 10a)', async () => {
    const reserva = await reservar(10);
    const r = await ctx.http().post(`/api/reservas/${reserva.id}/pagar`).set(auth())
      .send({ tokenPago: tarjeta.rechazada }).expect(402);
    expect(r.body.codigo).toBe('PAGO_RECHAZADO');
    expect(r.body.message).toMatch(/Fondos insuficientes/);
    let mias = await ctx.http().get('/api/reservas/mias').set(auth());
    expect(mias.body.find((m: any) => m.id === reserva.id).estado).toBe('pendiente');
    // pasarela sin respuesta: también se informa y se mantiene pendiente
    await ctx.http().post(`/api/reservas/${reserva.id}/pagar`).set(auth())
      .send({ tokenPago: tarjeta.sinRespuesta }).expect(402);
    // reintento con otra tarjeta
    await ctx.http().post(`/api/reservas/${reserva.id}/pagar`).set(auth())
      .send({ tokenPago: tarjeta.aprobada }).expect(200);
    mias = await ctx.http().get('/api/reservas/mias').set(auth());
    expect(mias.body.find((m: any) => m.id === reserva.id).estado).toBe('confirmada');
  });

  it('HU3-3: el comprobante se descarga como PDF', async () => {
    const reserva = await reservar(20);
    await ctx.http().post(`/api/reservas/${reserva.id}/pagar`).set(auth()).send({ tokenPago: tarjeta.aprobada });
    const r = await ctx.http().get(`/api/reservas/${reserva.id}/comprobante`).set(auth())
      .buffer(true).parse((res, cb) => {
        const partes: Buffer[] = [];
        res.on('data', (c: Buffer) => partes.push(c));
        res.on('end', () => cb(null, Buffer.concat(partes)));
      })
      .expect(200);
    expect(r.headers['content-type']).toMatch(/application\/pdf/);
    expect((r.body as Buffer).subarray(0, 4).toString()).toBe('%PDF');
  });

  it('una reserva pendiente no tiene comprobante y no se puede pagar dos veces', async () => {
    const reserva = await reservar(15);
    await ctx.http().get(`/api/reservas/${reserva.id}/comprobante`).set(auth()).expect(409);
    await ctx.http().post(`/api/reservas/${reserva.id}/pagar`).set(auth()).send({ tokenPago: tarjeta.aprobada }).expect(200);
    const r = await ctx.http().post(`/api/reservas/${reserva.id}/pagar`).set(auth())
      .send({ tokenPago: tarjeta.aprobada }).expect(409);
    expect(r.body.codigo).toBe('TRANSICION_INVALIDA');
  });

  it('HU3-4: con Yape/Plin aprobado la reserva queda CONFIRMADA y el comprobante indica el medio (FR-007)', async () => {
    const reserva = await reservar(9, 1, fechaFutura(4));
    const r = await ctx.http().post(`/api/reservas/${reserva.id}/pagar`).set(auth())
      .send({ medio: 'yape', tokenPago: yape.aprobado }).expect(200);
    expect(r.body.estado).toBe('confirmada');
    expect(r.body.medio).toBe('yape');
    expect(r.body.detalle).toBe('Yape/Plin •••• 5678');
  });

  it('HU3-5: con Yape/Plin sin saldo responde 402, la reserva sigue PENDIENTE y se puede pagar con tarjeta (curso 10a)', async () => {
    const reserva = await reservar(11, 1, fechaFutura(4));
    const r = await ctx.http().post(`/api/reservas/${reserva.id}/pagar`).set(auth())
      .send({ medio: 'yape', tokenPago: yape.rechazado }).expect(402);
    expect(r.body.message).toMatch(/Saldo insuficiente en Yape\/Plin/);
    await ctx.http().post(`/api/reservas/${reserva.id}/pagar`).set(auth())
      .send({ medio: 'tarjeta', tokenPago: tarjeta.aprobada }).expect(200);
  });

  it('un token de un medio no se acepta con otro medio (402) y un medio no admitido responde 400', async () => {
    const reserva = await reservar(12, 1, fechaFutura(4));
    await ctx.http().post(`/api/reservas/${reserva.id}/pagar`).set(auth())
      .send({ medio: 'yape', tokenPago: tarjeta.aprobada }).expect(402);
    await ctx.http().post(`/api/reservas/${reserva.id}/pagar`).set(auth())
      .send({ medio: 'tarjeta', tokenPago: yape.aprobado }).expect(402);
    const r = await ctx.http().post(`/api/reservas/${reserva.id}/pagar`).set(auth())
      .send({ medio: 'efectivo', tokenPago: tarjeta.aprobada }).expect(400);
    expect(r.body.codigo).toBe('DATOS_INVALIDOS');
  });

  it('FR-012: otro usuario no puede pagar ni descargar una reserva ajena', async () => {
    const reserva = await reservar(13);
    const ajeno = await nuevoCliente(ctx, 'Ajeno');
    await ctx.http().post(`/api/reservas/${reserva.id}/pagar`).set(auth(ajeno)).send({ tokenPago: tarjeta.aprobada }).expect(403);
    await ctx.http().get(`/api/reservas/${reserva.id}/comprobante`).set(auth(ajeno)).expect(403);
  });
});
