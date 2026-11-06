"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const app_prueba_1 = require("./app-prueba");
describe('HU3 · Pagar la reserva y obtener el comprobante (CU-01 pasos 9–12)', () => {
    let ctx;
    let token;
    beforeAll(async () => {
        ctx = await (0, app_prueba_1.crearApp)();
        token = await (0, app_prueba_1.nuevoCliente)(ctx, 'Pagador');
    });
    afterAll(async () => ctx.app.close());
    const auth = (t = token) => ({ Authorization: `Bearer ${t}` });
    async function reservar(hora, espacioId = 1, fecha = (0, app_prueba_1.fechaFutura)(3)) {
        const r = await ctx.http().post('/api/reservas').set(auth()).send({ espacioId, fecha, hora }).expect(201);
        return r.body;
    }
    it('HU3-1: con pago aprobado la reserva queda CONFIRMADA con número de operación y comprobante', async () => {
        const reserva = await reservar(18);
        const r = await ctx.http().post(`/api/reservas/${reserva.id}/pagar`).set(auth())
            .send({ medio: 'tarjeta', tokenPago: app_prueba_1.tarjeta.aprobada }).expect(200);
        expect(r.body.estado).toBe('confirmada');
        expect(r.body.nroOperacion).toMatch(/^OP-\d+/);
        expect(r.body.comprobante.numero).toBe(`C001-${String(reserva.id).padStart(6, '0')}`);
        const mias = await ctx.http().get('/api/reservas/mias').set(auth()).expect(200);
        const fila = mias.body.find((m) => m.id === reserva.id);
        expect(fila.estado).toBe('confirmada');
        expect(fila.comprobante).toBe(r.body.comprobante.numero);
    });
    it('HU3-2: con tarjeta rechazada responde 402 PAGO_RECHAZADO, la reserva sigue PENDIENTE y se puede reintentar (curso 10a)', async () => {
        const reserva = await reservar(10);
        const r = await ctx.http().post(`/api/reservas/${reserva.id}/pagar`).set(auth())
            .send({ tokenPago: app_prueba_1.tarjeta.rechazada }).expect(402);
        expect(r.body.codigo).toBe('PAGO_RECHAZADO');
        expect(r.body.message).toMatch(/Fondos insuficientes/);
        let mias = await ctx.http().get('/api/reservas/mias').set(auth());
        expect(mias.body.find((m) => m.id === reserva.id).estado).toBe('pendiente');
        await ctx.http().post(`/api/reservas/${reserva.id}/pagar`).set(auth())
            .send({ tokenPago: app_prueba_1.tarjeta.sinRespuesta }).expect(402);
        await ctx.http().post(`/api/reservas/${reserva.id}/pagar`).set(auth())
            .send({ tokenPago: app_prueba_1.tarjeta.aprobada }).expect(200);
        mias = await ctx.http().get('/api/reservas/mias').set(auth());
        expect(mias.body.find((m) => m.id === reserva.id).estado).toBe('confirmada');
    });
    it('HU3-3: el comprobante se descarga como PDF', async () => {
        const reserva = await reservar(20);
        await ctx.http().post(`/api/reservas/${reserva.id}/pagar`).set(auth()).send({ tokenPago: app_prueba_1.tarjeta.aprobada });
        const r = await ctx.http().get(`/api/reservas/${reserva.id}/comprobante`).set(auth())
            .buffer(true).parse((res, cb) => {
            const partes = [];
            res.on('data', (c) => partes.push(c));
            res.on('end', () => cb(null, Buffer.concat(partes)));
        })
            .expect(200);
        expect(r.headers['content-type']).toMatch(/application\/pdf/);
        expect(r.body.subarray(0, 4).toString()).toBe('%PDF');
    });
    it('una reserva pendiente no tiene comprobante y no se puede pagar dos veces', async () => {
        const reserva = await reservar(15);
        await ctx.http().get(`/api/reservas/${reserva.id}/comprobante`).set(auth()).expect(409);
        await ctx.http().post(`/api/reservas/${reserva.id}/pagar`).set(auth()).send({ tokenPago: app_prueba_1.tarjeta.aprobada }).expect(200);
        const r = await ctx.http().post(`/api/reservas/${reserva.id}/pagar`).set(auth())
            .send({ tokenPago: app_prueba_1.tarjeta.aprobada }).expect(409);
        expect(r.body.codigo).toBe('TRANSICION_INVALIDA');
    });
    it('FR-012: otro usuario no puede pagar ni descargar una reserva ajena', async () => {
        const reserva = await reservar(13);
        const ajeno = await (0, app_prueba_1.nuevoCliente)(ctx, 'Ajeno');
        await ctx.http().post(`/api/reservas/${reserva.id}/pagar`).set(auth(ajeno)).send({ tokenPago: app_prueba_1.tarjeta.aprobada }).expect(403);
        await ctx.http().get(`/api/reservas/${reserva.id}/comprobante`).set(auth(ajeno)).expect(403);
    });
});
//# sourceMappingURL=pagar.e2e-spec.js.map