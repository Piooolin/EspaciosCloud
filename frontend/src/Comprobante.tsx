import { useState } from 'react';
import { Icon } from './icons';
import { soles } from './Reservar';
import { descargarComprobante } from './api';

export interface Recibo {
  id: number;
  numero: string;
  codigo: string;
  espacio: string;
  tipo: string;
  fecha: string;
  hora: number;
  precio: number;
  cliente: string;
  emitido: string;
  pago?: string;
}

function fechaLarga(f: string) {
  const [y, m, d] = f.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('es-PE', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });
}

export function Comprobante({ recibo, onClose }: { recibo: Recibo; onClose: () => void }) {
  // PantallaComprobante (P04) · paso 12: descarga del PDF que genera la API (Comprobante.generarPDF)
  const [error, setError] = useState<string | null>(null);
  async function descargar() {
    setError(null);
    try { await descargarComprobante(recibo.id, recibo.codigo); }
    catch (e: any) { setError(e.message); }
  }

  return (
    <div className="comprobante-wrap">
      <div className="comprobante" id="comprobante">
        <div className="comprobante__top">
          <span className="brand__mark" aria-hidden="true"><Icon.bolt width={20} height={20} /></span>
          <div>
            <strong>EspaciosCloud</strong>
            <span>Comprobante {recibo.numero}</span>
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
          {recibo.pago && <div><dt>Pago</dt><dd>{recibo.pago}</dd></div>}
        </dl>

        <p className="comprobante__pie">Emitido {recibo.emitido} · Pagado mediante pasarela</p>
      </div>

      {error && <p className="pago__nota" role="alert">{error}</p>}
      <div className="comprobante__acciones">
        <button className="btn-ghost" onClick={descargar}>Descargar comprobante (PDF)</button>
        <button className="btn btn--primary" onClick={onClose}>Listo</button>
      </div>
    </div>
  );
}
