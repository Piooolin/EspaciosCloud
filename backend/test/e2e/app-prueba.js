"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.tarjeta = exports.fechaFutura = exports.RelojFalso = void 0;
exports.crearApp = crearApp;
exports.nuevoCliente = nuevoCliente;
exports.precioEnGrilla = precioEnGrilla;
const dotenv = __importStar(require("dotenv"));
const testing_1 = require("@nestjs/testing");
const supertest_1 = __importDefault(require("supertest"));
const reloj_1 = require("../../src/comun/reloj");
dotenv.config({ quiet: true });
process.env.DB_NAME = process.env.DB_NAME_TEST || 'espacioscloud_test';
process.env.DB_DROP_SCHEMA = 'true';
class RelojFalso {
    constructor() {
        this.t = new Date();
    }
    ahora() {
        return new Date(this.t);
    }
    avanzarMinutos(min) {
        this.t = new Date(this.t.getTime() + min * 60_000);
    }
}
exports.RelojFalso = RelojFalso;
async function crearApp() {
    const { AppModule } = await Promise.resolve().then(() => __importStar(require('../../src/app.module')));
    const reloj = new RelojFalso();
    const modulo = await testing_1.Test.createTestingModule({ imports: [AppModule] })
        .overrideProvider(reloj_1.RELOJ)
        .useValue(reloj)
        .compile();
    const app = modulo.createNestApplication({ logger: ['error'] });
    app.setGlobalPrefix('api');
    await app.listen(0);
    const url = await app.getUrl();
    return { app, reloj, http: () => (0, supertest_1.default)(url) };
}
let n = 0;
async function nuevoCliente(ctx, nombre = 'Cliente') {
    n += 1;
    const res = await ctx
        .http()
        .post('/api/auth/registro')
        .send({ nombre: `${nombre} ${n}`, email: `cliente${n}.${Date.now()}@prueba.pe`, password: 'secreto123' })
        .expect(201);
    return res.body.token;
}
const fechaFutura = (dias = 3) => (0, reloj_1.fechaISO)(new Date(Date.now() + dias * 86_400_000));
exports.fechaFutura = fechaFutura;
exports.tarjeta = {
    aprobada: 'tkn_test_1111_e2e01',
    rechazada: 'tkn_test_0002_e2e02',
    sinRespuesta: 'tkn_test_0119_e2e03',
};
async function precioEnGrilla(ctx, espacioId, fecha, hora) {
    const r = await ctx.http().get(`/api/espacios/${espacioId}/disponibilidad?fecha=${fecha}`).expect(200);
    return r.body.franjas.find((f) => f.hora === hora);
}
//# sourceMappingURL=app-prueba.js.map