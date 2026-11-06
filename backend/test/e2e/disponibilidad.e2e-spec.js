"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const app_prueba_1 = require("./app-prueba");
describe('HU1 · Consultar disponibilidad (CU-01 pasos 1–3)', () => {
    let ctx;
    beforeAll(async () => (ctx = await (0, app_prueba_1.crearApp)()));
    afterAll(async () => ctx.app.close());
    it('HU1-1: devuelve 14 franjas de 08:00 a 21:00 con precio = base × factor y factor en [0.70, 1.80]', async () => {
        const r = await ctx.http().get(`/api/espacios/1/disponibilidad?fecha=${(0, app_prueba_1.fechaFutura)(4)}`).expect(200);
        expect(r.body.franjas).toHaveLength(14);
        expect(r.body.franjas[0].hora).toBe(8);
        expect(r.body.franjas[13].hora).toBe(21);
        for (const f of r.body.franjas) {
            expect(f.factor).toBeGreaterThanOrEqual(0.7);
            expect(f.factor).toBeLessThanOrEqual(1.8);
            expect(f.precio).toBeCloseTo(r.body.espacio.tarifaBase * f.factor, 1);
            expect(['valle', 'normal', 'pico']).toContain(f.categoria);
            expect(f.desglose).toHaveProperty('factorAntelacion');
        }
    });
    it('HU1-2: una franja con reserva activa aparece como no disponible', async () => {
        const token = await (0, app_prueba_1.nuevoCliente)(ctx);
        const fecha = (0, app_prueba_1.fechaFutura)(4);
        await ctx.http().post('/api/reservas').set('Authorization', `Bearer ${token}`)
            .send({ espacioId: 1, fecha, hora: 12 }).expect(201);
        const r = await ctx.http().get(`/api/espacios/1/disponibilidad?fecha=${fecha}`).expect(200);
        expect(r.body.franjas.find((f) => f.hora === 12).disponible).toBe(false);
        expect(r.body.franjas.find((f) => f.hora === 13).disponible).toBe(true);
        expect(r.body.ocupacionPct).toBe(7);
    });
    it('HU1-3: una fecha pasada se rechaza con FECHA_INVALIDA (curso 2a)', async () => {
        const r = await ctx.http().get('/api/espacios/1/disponibilidad?fecha=2020-01-01').expect(400);
        expect(r.body.codigo).toBe('FECHA_INVALIDA');
        expect(r.body.message).toMatch(/ya pasó/);
    });
    it('SC-001: responde en menos de 3 segundos', async () => {
        const t0 = Date.now();
        await ctx.http().get(`/api/espacios/2/disponibilidad?fecha=${(0, app_prueba_1.fechaFutura)(6)}`).expect(200);
        expect(Date.now() - t0).toBeLessThan(3000);
    });
});
//# sourceMappingURL=disponibilidad.e2e-spec.js.map