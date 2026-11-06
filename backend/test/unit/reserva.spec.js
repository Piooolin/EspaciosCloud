"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const reserva_entity_1 = require("../../src/reservas/entidades/reserva.entity");
const errores_1 = require("../../src/reservas/errores");
const tarifario = {
    tarifaBase: 80, antelacionHoras: 30, ocupacionPct: 0, factorAntelacion: -0.0833, factorOcupacion: 0,
    factorTipoHora: 0.25, factorTotal: 1.1667, tarifaFinal: 93.34, categoria: 'pico',
};
const ahora = new Date(2026, 10, 10, 10, 0);
const nueva = () => reserva_entity_1.Reserva.crear({ usuarioId: 1, cliente: 'Diego', espacioId: 1, fecha: '2026-11-12', hora: 19, tarifario, ahora });
describe('Reserva (dominio)', () => {
    it('se crea PENDIENTE con plazo de 10 minutos y el precio del tarifario (RN-03, RN-05)', () => {
        const r = nueva();
        expect(r.estado).toBe('pendiente');
        expect(r.fechaLimitePago.getTime() - ahora.getTime()).toBe(reserva_entity_1.PLAZO_PAGO_MS);
        expect(r.precio).toBe(93.34);
        expect(r.codigo).toMatch(/^EC-261110-[A-Z0-9]{4}$/);
        expect(r.segundosRestantes(ahora)).toBe(600);
    });
    it('PENDIENTE → CONFIRMADA al aprobarse el pago', () => {
        const r = nueva();
        r.confirmar();
        expect(r.estado).toBe('confirmada');
    });
    it('PENDIENTE → CANCELADA cuando el Cliente desiste', () => {
        const r = nueva();
        r.cancelar('desistida');
        expect(r.estado).toBe('cancelada');
        expect(r.motivoCancelacion).toBe('desistida');
    });
    it('detecta el vencimiento solo después de la fecha límite', () => {
        const r = nueva();
        expect(r.estaVencida(new Date(ahora.getTime() + reserva_entity_1.PLAZO_PAGO_MS))).toBe(false);
        expect(r.estaVencida(new Date(ahora.getTime() + reserva_entity_1.PLAZO_PAGO_MS + 1000))).toBe(true);
    });
    it('no permite confirmar ni cancelar una reserva que ya no está pendiente', () => {
        const r = nueva();
        r.cancelar('vencida');
        expect(() => r.confirmar()).toThrow(errores_1.TransicionInvalida);
        expect(() => r.cancelar('desistida')).toThrow(errores_1.TransicionInvalida);
        const c = nueva();
        c.confirmar();
        expect(() => c.cancelar('desistida')).toThrow(errores_1.TransicionInvalida);
    });
});
//# sourceMappingURL=reserva.spec.js.map