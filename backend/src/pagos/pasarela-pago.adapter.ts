// T023 · PasarelaPagoAdapter en modo sandbox (research.md D3).
// Imita a una pasarela peruana (Culqi / Niubiz / Izipay) con tarjetas de prueba:
//   4111 1111 1111 1111 → aprobada
//   4000 0000 0000 0002 → rechazada (fondos insuficientes)
//   4000 0000 0000 0119 → la pasarela no responde
// En Transición se reemplaza por el adaptador real cambiando solo el proveedor en PagosModule.

import { Injectable, Logger } from '@nestjs/common';
import { IPasarelaPago, ResultadoCobro, ultimos4DelToken } from './pasarela-pago';

@Injectable()
export class PasarelaPagoAdapter implements IPasarelaPago {
  private readonly log = new Logger('PasarelaPago(sandbox)');
  private readonly anulados = new Set<string>();

  async cobrar(monto: number, referencia: string, tokenPago: string): Promise<ResultadoCobro> {
    if (!/^tkn_test_\d{4}_[a-z0-9]+$/i.test(tokenPago || '')) {
      return { aprobado: false, motivo: 'El token de pago no es válido. Vuelve a ingresar la tarjeta.' };
    }
    const ultimos4 = ultimos4DelToken(tokenPago);
    await new Promise((r) => setTimeout(r, 150)); // latencia de red simulada
    if (ultimos4 === '0002') {
      return { aprobado: false, motivo: 'Fondos insuficientes.' };
    }
    if (ultimos4 === '0119') {
      return { aprobado: false, motivo: 'La pasarela de pago no respondió a tiempo.' };
    }
    const nroOperacion = `OP-${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 90 + 10)}`;
    this.log.log(`Cobro aprobado ${referencia} · S/ ${monto.toFixed(2)} · ${nroOperacion}`);
    return { aprobado: true, nroOperacion };
  }

  async anular(nroOperacion: string): Promise<void> {
    this.anulados.add(nroOperacion);
    this.log.warn(`Cobro anulado ${nroOperacion}`);
  }
}
