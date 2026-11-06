import { Icon } from './icons';
import { soles } from './Reservar';

export interface Recibo {
  codigo: string;
  espacio: string;
  tipo: string;
  fecha: string;
  hora: number;
  precio: number;
  cliente: string;
  emitido: string;
}

function fechaLarga(f: string) {
  const [y, m, d] = f.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('es-PE', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });
}

export function Comprobante({ recibo, onClose }: { recibo: Recibo; onClose: () => void }) {
  function descargar() {
    const txt = [
      'COMPROBANTE DE RESERVA — Yield Management',
      '==========================================',
      `Código:    ${recibo.codigo}`,
      `Cliente:   ${recibo.cliente}`,
      `Espacio:   ${recibo.espacio} (${recibo.tipo})`,
      `Fecha:     ${fechaLarga(recibo.fecha)}`,
      `Horario:   ${String(recibo.hora).padStart(2, '0')}:00 – ${String(recibo.hora + 1).padStart(2, '0')}:00`,
      `Total:     S/ ${soles(recibo.precio)}`,
      `Emitido:   ${recibo.emitido}`,
      '==========================================',
      'Precio calculado por el motor de yield management.',
    ].join('\n');
    const url = URL.createObjectURL(new Blob([txt], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url; a.download = `reserva-${recibo.codigo}.txt`;
    a.click(); URL.revokeObjectURL(url);
  }

  return (
    <div className="comprobante-wrap">
      <div className="comprobante" id="comprobante">
        <div className="comprobante__top">
          <span className="brand__mark" aria-hidden="true"><Icon.bolt width={20} height={20} /></span>
          <div>
            <strong>Yield Management</strong>
            <span>Comprobante de reserva</span>
          </div>
          <span className="comprobante__estado"><Icon.check width={14} height={14} /> Confirmada</span>
        </div>

        <div className="comprobante__monto">
          <span>Total pagado</span>
          <b>S/ {soles(recibo.precio)}</b>
        </div>

        <dl className="comprobante__datos">
          <div><dt>Código</dt><dd>{recibo.codigo}</dd></div>
          <div><dt>Cliente</dt><dd>{recibo.cliente}</dd></div>
          <div><dt>Espacio</dt><dd>{recibo.espacio}</dd></div>
          <div><dt>Tipo</dt><dd>{recibo.tipo}</dd></div>
          <div><dt>Fecha</dt><dd style={{ textTransform: 'capitalize' }}>{fechaLarga(recibo.fecha)}</dd></div>
          <div><dt>Horario</dt><dd>{String(recibo.hora).padStart(2, '0')}:00 – {String(recibo.hora + 1).padStart(2, '0')}:00</dd></div>
        </dl>

        <p className="comprobante__pie">Emitido {recibo.emitido} · Documento de demostración</p>
      </div>

      <div className="comprobante__acciones">
        <button className="btn-ghost" onClick={() => window.print()}>Imprimir / PDF</button>
        <button className="btn-ghost" onClick={descargar}>Descargar .txt</button>
        <button className="btn btn--primary" onClick={onClose}>Listo</button>
      </div>
    </div>
  );
}
