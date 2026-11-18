// T026 · Comprobante.generarPDF() del diseño: PDF en memoria con pdfkit (research.md D5).
import { Injectable } from '@nestjs/common';
import PDFDocument from 'pdfkit';
import type { Reserva } from './entidades/reserva.entity';
import type { Comprobante } from './entidades/comprobante.entity';
import type { Pago } from './entidades/pago.entity';
import type { Espacio } from '../espacios/espacio.entity';
import { detalleMedio } from '../pagos/pasarela-pago';

const soles = (n: number) => `S/ ${Number(n).toFixed(2)}`;
const hh = (h: number) => `${String(h).padStart(2, '0')}:00`;

@Injectable()
export class ComprobantePdfService {
  generar(d: { reserva: Reserva; comprobante: Comprobante; pago: Pago; espacio: Espacio }): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ size: 'A5', margin: 40, info: { Title: `Comprobante ${d.comprobante.numero}` } });
      const partes: Buffer[] = [];
      doc.on('data', (b: Buffer) => partes.push(b));
      doc.on('end', () => resolve(Buffer.concat(partes)));
      doc.on('error', reject);

      const azul = '#1F3A68';
      doc.rect(0, 0, doc.page.width, 70).fill(azul);
      doc.fillColor('#FFFFFF').fontSize(18).font('Helvetica-Bold').text('EspaciosCloud', 40, 22);
      doc.fontSize(9).font('Helvetica').text('Comprobante de reserva', 40, 44);
      doc.fontSize(10).font('Helvetica-Bold').text(d.comprobante.numero, 40, 30, { align: 'right' });

      doc.moveDown(3).fillColor('#1F2A44');
      const ancho = doc.page.width - 80;
      const fila = (k: string, v: string) => {
        const y = doc.y;
        doc.font('Helvetica-Bold').fontSize(10).text(k, 40, y, { width: 110 });
        const yk = doc.y;
        doc.font('Helvetica').text(v, 155, y, { width: ancho - 115 });
        doc.y = Math.max(yk, doc.y) + 4;
      };
      doc.y = 95;
      fila('Código de reserva:', d.reserva.codigo);
      fila('Cliente:', d.reserva.cliente);
      fila('Espacio:', `${d.espacio.nombre} (${d.espacio.tipo})`);
      fila('Fecha:', d.reserva.fecha);
      fila('Horario:', `${hh(d.reserva.hora)} – ${hh(d.reserva.hora + 1)}`);
      fila('Medio de pago:', detalleMedio(d.pago?.medio ?? 'tarjeta', d.pago?.ultimos4 ?? '----'));
      fila('N.° de operación:', d.comprobante.nroOperacion);
      fila('Emitido:', new Date(d.comprobante.fechaEmision).toLocaleString('es-PE'));

      doc.moveDown(0.6).font('Helvetica-Bold').fontSize(11).fillColor(azul).text('Desglose de la tarifa dinámica', 40);
      doc.moveDown(0.3).fillColor('#1F2A44');
      const t = d.reserva.tarifario;
      const pct = (n: number) => `${n >= 0 ? '+' : '-'}${Math.abs(n * 100).toFixed(1)} %`;
      fila('Tarifa base', soles(t.tarifaBase));
      fila('Antelación', pct(t.factorAntelacion));
      fila('Ocupación', pct(t.factorOcupacion));
      fila(`Tipo de hora`, `${pct(t.factorTipoHora)} (${t.categoria})`);
      fila('Factor aplicado', `${t.factorTotal.toFixed(4)} (entre 0.70 y 1.80)`);

      doc.moveDown(0.8);
      const y = doc.y;
      doc.rect(40, y, doc.page.width - 80, 40).fill('#EEF3FB');
      doc.fillColor(azul).font('Helvetica-Bold').fontSize(13).text(`Total pagado: ${soles(d.comprobante.montoTotal)}`, 52, y + 13);
      doc.fillColor('#6B7280').font('Helvetica').fontSize(8)
        .text('Pago procesado por la pasarela de pago. La plataforma no almacena datos de tarjeta ni de la billetera.', 40, y + 55);
      doc.end();
    });
  }
}
