// T023 · PasarelaPagoAdapter en modo sandbox (research.md D3 y D9).
// Imita a una pasarela peruana (Culqi / Niubiz / Izipay) con datos de prueba:
//   Tarjeta 4111 1111 1111 1111 → aprobada
//   Tarjeta 4000 0000 0000 0002 → rechazada (fondos insuficientes)
//   Tarjeta 4000 0000 0000 0119 → la pasarela no responde
//   Yape/Plin: celular terminado en 0002 → rechazado (saldo insuficiente); en 0119 → sin respuesta; otro → aprobado
// En Transición se reemplaza por el adaptador real cambiando solo el proveedor en PagosModule.

import { Injectable, Logger } from '@nestjs/common';
import { IPasarelaPago, ResultadoCobro, ultimos4DelToken } from './pasarela-pago';

@Injectable()
export class PasarelaPagoAdapter implements IPasarelaPago {
  private readonly log = new Logger('PasarelaPago(sandbox)');
  private readonly anulados = new Set<string>();

  async cobrar(monto: number, referencia: string, tokenPago: string): Promise<ResultadoCobro> {
    if (!/^tkn_(test|yape)_\d{4}_[a-z0-9]+$/i.test(tokenPago || '')) {
      return { aprobado: false, motivo: 'El token de pago no es válido. Vuelve a ingresar los datos de pago.' };
    }
    const esYape = tokenPago.startsWith('tkn_yape_');
    const ultimos4 = ultimos4DelToken(tokenPago);
    await new Promise((r) => setTimeout(r, 150)); // latencia de red simulada
    if (ultimos4 === '0002') {
      return { aprobado: false, motivo: esYape ? 'Saldo insuficiente en Yape/Plin.' : 'Fondos insuficientes.' };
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
