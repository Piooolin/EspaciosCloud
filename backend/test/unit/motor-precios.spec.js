"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const regla_precio_entity_1 = require("../../src/precios/regla-precio.entity");
const motor_precios_service_1 = require("../../src/precios/motor-precios.service");
function regla(tarifaBase = 80) {
    return Object.assign(new regla_precio_entity_1.ReglaPrecio(), {
        tarifaBase, ajusteAntelacionMax: 0.2, ajusteOcupacionMax: 0.5, ajusteHoraPico: 0.25, ajusteHoraValle: 0.15,
        factorMinimo: 0.7, factorMaximo: 1.8, horasPico: '18,19,20,21', horasValle: '8,9,10,14,15', vigente: true,
    });
}
describe('ReglaPrecio.calcularFactor', () => {
    it('hora normal, sin antelación ni ocupación → factor 1', () => {
        const f = regla().calcularFactor(0, 0, 12);
        expect(f.categoria).toBe('normal');
        expect(f.factorTotal).toBe(1);
    });
    it('hora pico suma +25 % y hora valle resta −15 %', () => {
        expect(regla().calcularFactor(0, 0, 19).factorTotal).toBe(1.25);
        expect(regla().calcularFactor(0, 0, 9).factorTotal).toBe(0.85);
    });
    it('la antelación descuenta hasta −20 % a partir de 72 h', () => {
        expect(regla().calcularFactor(36, 0, 12).factorAntelacion).toBeCloseTo(-0.1, 4);
        expect(regla().calcularFactor(72, 0, 12).factorAntelacion).toBeCloseTo(-0.2, 4);
        expect(regla().calcularFactor(500, 0, 12).factorAntelacion).toBeCloseTo(-0.2, 4);
    });
    it('la ocupación suma hasta +50 %', () => {
        expect(regla().calcularFactor(0, 50, 12).factorOcupacion).toBeCloseTo(0.25, 4);
        expect(regla().calcularFactor(0, 100, 12).factorOcupacion).toBeCloseTo(0.5, 4);
    });
    it('el factor nunca baja de 0.70 (valle + máxima antelación)', () => {
        const f = regla().calcularFactor(100, 0, 8);
        expect(f.factorTotal).toBe(0.7);
    });
    it('el factor nunca sube de 1.80 (pico + ocupación total)', () => {
        const f = regla().calcularFactor(0, 100, 20);
        expect(f.factorTotal).toBe(1.75);
        const g = Object.assign(regla(), { ajusteHoraPico: 0.5 }).calcularFactor(0, 100, 20);
        expect(g.factorTotal).toBe(1.8);
    });
});
describe('MotorPrecios.calcularTarifa', () => {
    const motor = new motor_precios_service_1.MotorPrecios();
    const ahora = new Date(2026, 10, 10, 9, 30);
    it('mide la antelación en horas COMPLETAS hasta el inicio de la franja', () => {
        expect(motor_precios_service_1.MotorPrecios.horasDeAntelacion('2026-11-10', 12, ahora)).toBe(2);
        expect(motor_precios_service_1.MotorPrecios.horasDeAntelacion('2026-11-10', 9, ahora)).toBe(0);
    });
    it('tarifa final = tarifa base × factor, redondeada a céntimos', () => {
        const t = motor.calcularTarifa(regla(80), '2026-11-13', 19, 0, ahora);
        expect(t.antelacionHoras).toBe(81);
        expect(t.factorTotal).toBe(1.05);
        expect(t.tarifaFinal).toBe(84);
        expect(t.categoria).toBe('pico');
    });
    it('el precio no cambia dentro de la misma hora (evita falsos avisos de tarifa actualizada)', () => {
        const a = motor.calcularTarifa(regla(), '2026-11-11', 12, 0, new Date(2026, 10, 10, 9, 5));
        const b = motor.calcularTarifa(regla(), '2026-11-11', 12, 0, new Date(2026, 10, 10, 9, 55));
        expect(a.tarifaFinal).toBe(b.tarifaFinal);
    });
    it('la ocupación del día se calcula sobre 14 franjas', () => {
        expect(motor_precios_service_1.MotorPrecios.ocupacionPct(7)).toBe(50);
        expect(motor_precios_service_1.MotorPrecios.ocupacionPct(14)).toBe(100);
    });
});
//# sourceMappingURL=motor-precios.spec.js.map