"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const temporizador_expiracion_service_1 = require("../../src/reservas/temporizador-expiracion.service");
const app_prueba_1 = require("./app-prueba");
describe('HU4 · Liberar la franja (cursos 9a y 10b)', () => {
    let ctx;
    let token;
    beforeAll(async () => {
        ctx = await (0, app_prueba_1.crearApp)();
        token = await (0, app_prueba_1.nuevoCliente)(ctx, 'Indeciso');
    });
    afterAll(async () => ctx.app.close());
    const auth = () => ({ Authorization: `Bearer ${token}` });
    const fecha = (0, app_prueba_1.fechaFutura)(2);
    it('HU4-1: al cancelar en la pantalla de pago la reserva queda CANCELADA (desistida) y la franja libre', async () => {
        const res = await ctx.http().post('/api/reservas').set(auth()).send({ espacioId: 1, fecha, hora: 9 }).expect(201);
        const r = await ctx.http().patch(`/api/reservas/${res.body.id}/cancelar`).set(auth()).expect(200);
        expect(r.body.estado).toBe('cancelada');
        expect(r.body.motivoCancelacion).toBe('desistida');
        expect((await (0, app_prueba_1.precioEnGrilla)(ctx, 1, fecha, 9)).disponible).toBe(true);
        const otro = await (0, app_prueba_1.nuevoCliente)(ctx, 'Siguiente');
        await ctx.http().post('/api/reservas').set('Authorization', `Bearer ${otro}`).send({ espacioId: 1, fecha, hora: 9 }).expect(201);
    });
    it('HU4-2 / SC-004: el temporizador cancela las pendientes vencidas y libera la franja', async () => {
        const res = await ctx.http().post('/api/reservas').set(auth()).send({ espacioId: 2, fecha, hora: 17 }).expect(201);
        const temporizador = ctx.app.get(temporizador_expiracion_service_1.TemporizadorExpiracion);
        expect(await temporizador.ejecutar()).toBe(0);
        ctx.reloj.avanzarMinutos(11);
        expect(await temporizador.ejecutar()).toBeGreaterThanOrEqual(1);
        const mias = await ctx.http().get('/api/reservas/mias').set(auth());
        const fila = mias.body.find((m) => m.id === res.body.id);
        expect(fila.estado).toBe('cancelada');
        expect(fila.motivoCancelacion).toBe('vencida');
        expect((await (0, app_prueba_1.precioEnGrilla)(ctx, 2, fecha, 17)).disponible).toBe(true);
    });
    it('HU4-3: pagar una reserva vencida responde 410 RESERVA_VENCIDA y no cobra (aviso E04)', async () => {
        const res = await ctx.http().post('/api/reservas').set(auth()).send({ espacioId: 3, fecha, hora: 14 }).expect(201);
        ctx.reloj.avanzarMinutos(10.5);
        const r = await ctx.http().post(`/api/reservas/${res.body.id}/pagar`).set(auth())
            .send({ tokenPago: app_prueba_1.tarjeta.aprobada }).expect(410);
        expect(r.body.codigo).toBe('RESERVA_VENCIDA');
        const mias = await ctx.http().get('/api/reservas/mias').set(auth());
        expect(mias.body.find((m) => m.id === res.body.id).estado).toBe('cancelada');
    });
    it('una reserva confirmada no se puede cancelar desde este flujo', async () => {
        const res = await ctx.http().post('/api/reservas').set(auth()).send({ espacioId: 3, fecha, hora: 15 }).expect(201);
        await ctx.http().post(`/api/reservas/${res.body.id}/pagar`).set(auth()).send({ tokenPago: app_prueba_1.tarjeta.aprobada }).expect(200);
        const r = await ctx.http().patch(`/api/reservas/${res.body.id}/cancelar`).set(auth()).expect(409);
        expect(r.body.codigo).toBe('TRANSICION_INVALIDA');
    });
});
//# sourceMappingURL=vencimiento.e2e-spec.js.map