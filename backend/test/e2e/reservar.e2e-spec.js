"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const app_prueba_1 = require("./app-prueba");
describe('HU2 · Confirmar la reserva y bloquear la franja (CU-01 pasos 4–8)', () => {
    let ctx;
    let token;
    beforeAll(async () => {
        ctx = await (0, app_prueba_1.crearApp)();
        token = await (0, app_prueba_1.nuevoCliente)(ctx, 'Diego');
    });
    afterAll(async () => ctx.app.close());
    const auth = () => ({ Authorization: `Bearer ${token}` });
    it('HU2-1: registra una reserva PENDIENTE con código, desglose y 10 minutos de plazo', async () => {
        const fecha = (0, app_prueba_1.fechaFutura)(3);
        const franja = await (0, app_prueba_1.precioEnGrilla)(ctx, 1, fecha, 19);
        const r = await ctx.http().post('/api/reservas').set(auth())
            .send({ espacioId: 1, fecha, hora: 19, tarifaMostrada: franja.precio }).expect(201);
        expect(r.body.estado).toBe('pendiente');
        expect(r.body.codigo).toMatch(/^EC-\d{6}-[A-Z0-9]{4}$/);
        expect(r.body.precio).toBe(franja.precio);
        expect(r.body.segundosRestantes).toBe(600);
        expect(r.body.desglose.factorTotal).toBe(franja.factor);
    });
    it('HU2-2: si la tarifa cambió, responde 409 TARIFA_ACTUALIZADA con el nuevo precio y no crea la reserva (curso 7a)', async () => {
        const fecha = (0, app_prueba_1.fechaFutura)(5);
        const mostrada = await (0, app_prueba_1.precioEnGrilla)(ctx, 2, fecha, 16);
        const otro = await (0, app_prueba_1.nuevoCliente)(ctx, 'Otro');
        await ctx.http().post('/api/reservas').set('Authorization', `Bearer ${otro}`)
            .send({ espacioId: 2, fecha, hora: 11 }).expect(201);
        const r = await ctx.http().post('/api/reservas').set(auth())
            .send({ espacioId: 2, fecha, hora: 16, tarifaMostrada: mostrada.precio }).expect(409);
        expect(r.body.codigo).toBe('TARIFA_ACTUALIZADA');
        expect(r.body.precioAnterior).toBe(mostrada.precio);
        expect(r.body.precio).toBeGreaterThan(mostrada.precio);
        expect(r.body.desglose.factorOcupacion).toBeGreaterThan(0);
        const grilla = await (0, app_prueba_1.precioEnGrilla)(ctx, 2, fecha, 16);
        expect(grilla.disponible).toBe(true);
        await ctx.http().post('/api/reservas').set(auth())
            .send({ espacioId: 2, fecha, hora: 16, tarifaMostrada: r.body.precio }).expect(201);
    });
    it('HU2-3: si otro cliente tomó la franja, responde 409 FRANJA_TOMADA sin cobrar (curso 7b)', async () => {
        const fecha = (0, app_prueba_1.fechaFutura)(3);
        const otro = await (0, app_prueba_1.nuevoCliente)(ctx, 'Rival');
        const r = await ctx.http().post('/api/reservas').set('Authorization', `Bearer ${otro}`)
            .send({ espacioId: 1, fecha, hora: 19 }).expect(409);
        expect(r.body.codigo).toBe('FRANJA_TOMADA');
    });
    it('HU2-4 / SC-002: de 20 confirmaciones simultáneas sobre la misma franja, exactamente una tiene éxito', async () => {
        const fecha = (0, app_prueba_1.fechaFutura)(7);
        const tokens = await Promise.all(Array.from({ length: 20 }, (_, i) => (0, app_prueba_1.nuevoCliente)(ctx, `Concurrente`)));
        const respuestas = await Promise.all(tokens.map((t) => ctx.http().post('/api/reservas').set('Authorization', `Bearer ${t}`).send({ espacioId: 3, fecha, hora: 20 })));
        const exitos = respuestas.filter((r) => r.status === 201);
        const tomadas = respuestas.filter((r) => r.status === 409 && r.body.codigo === 'FRANJA_TOMADA');
        expect(exitos).toHaveLength(1);
        expect(tomadas).toHaveLength(19);
    });
    it('rechaza una hora fuera del horario de atención', async () => {
        const r = await ctx.http().post('/api/reservas').set(auth())
            .send({ espacioId: 1, fecha: (0, app_prueba_1.fechaFutura)(3), hora: 23 }).expect(400);
        expect(r.body.codigo).toBe('FECHA_INVALIDA');
    });
    it('exige sesión iniciada', async () => {
        await ctx.http().post('/api/reservas').send({ espacioId: 1, fecha: (0, app_prueba_1.fechaFutura)(3), hora: 10 }).expect(401);
    });
});
//# sourceMappingURL=reservar.e2e-spec.js.map