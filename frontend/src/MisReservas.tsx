import { Icon } from './icons';
import { MiReserva, descargarComprobante } from './api';
import { soles } from './Reservar';

// T033 · estados de la máquina de estados de Reserva, con color y texto (principio VII)
const ESTADO = {
  pendiente: { txt: 'Pendiente de pago', cls: 'est--pend' },
  confirmada: { txt: 'Confirmada', cls: 'est--ok' },
  completada: { txt: 'Completada', cls: 'est--done' },
  cancelada: { txt: 'Cancelada', cls: 'est--cancel' },
} as const;

type EstadoMostrado = keyof typeof ESTADO;

// El backend guarda 'pendiente' / 'confirmada' / 'cancelada'. Mostramos 'completada' cuando la
// fecha y hora de una reserva confirmada ya pasaron.
function estadoMostrado(r: MiReserva): EstadoMostrado {
  if (r.estado === 'cancelada') return 'cancelada';
  if (r.estado === 'pendiente') return 'pendiente';
  const inicio = new Date(`${r.fecha}T${String(r.hora).padStart(2, '0')}:00:00`);
  return inicio.getTime() < Date.now() ? 'completada' : 'confirmada';
}

function fechaCorta(f: string) {
  const [y, m, d] = f.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('es-PE', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
  });
}

export function MisReservas({
  reservas,
  onCancelar,
  onPagar,
  onReservar,
}: {
  reservas: MiReserva[];
  onCancelar: (id: number) => void;
  onPagar: (id: number) => void;
  onReservar: () => void;
}) {
  const activas = reservas.filter((r) => r.estado === 'confirmada');
  const total = activas.reduce((s, r) => s + r.precio, 0);

  return (
    <section aria-label="Mis reservas">
      <div className="seccion-head">
        <div>
          <h2 className="seccion-titulo">Mis reservas</h2>
          <p className="seccion-sub">Historial y próximas reservas de tu cuenta.</p>
        </div>
        <div className="resumen-pill">
          <span><b>{activas.length}</b> {activas.length === 1 ? 'confirmada' : 'confirmadas'}</span>
          <span className="resumen-pill__sep" />
          <span>Total <b>S/ {soles(total)}</b></span>
        </div>
      </div>

      {reservas.length === 0 ? (
        <div className="vacio">
          <Icon.calendarCheck width={28} height={28} aria-hidden="true" />
          <p>Aún no tienes reservas.</p>
          <button className="btn btn--primary btn--auto" onClick={onReservar}>Ver canchas</button>
        </div>
      ) : (
        <div className="reservas">
          {reservas.map((r) => {
            const estado = estadoMostrado(r);
            const e = ESTADO[estado];
            return (
              <article key={r.id} className={`reserva ${estado === 'cancelada' ? 'is-cancel' : ''}`}>
                <span className="reserva__ico" aria-hidden="true"><Icon.calendarCheck width={20} height={20} /></span>
                <div className="reserva__main">
                  <div className="reserva__top">
                    <h3>{r.espacio}</h3>
                    <span className={`est ${e.cls}`}>{e.txt}</span>
                  </div>
                  <p className="reserva__meta">
                    {r.tipo} · {fechaCorta(r.fecha)} · {String(r.hora).padStart(2, '0')}:00–{String(r.hora + 1).padStart(2, '0')}:00
                    {r.estado === 'pendiente' && ` · vence en ${Math.ceil(r.segundosRestantes / 60)} min`}
                    {r.estado === 'cancelada' && r.motivoCancelacion && ` · ${r.motivoCancelacion === 'vencida' ? 'plazo de pago vencido' : 'cancelada por el cliente'}`}
                  </p>
                </div>
                <div className="reserva__precio">
                  <span className="reserva__monto">S/ {soles(r.precio)}</span>
                  <span className="reserva__cod">{r.codigo}</span>
                </div>
                {estado === 'pendiente' && (
                  <button className="btn btn--primary btn--sm" onClick={() => onPagar(r.id)}>
                    Pagar
                  </button>
                )}
                {estado === 'pendiente' && (
                  <button className="btn-ghost btn-ghost--danger" onClick={() => onCancelar(r.id)}>
                    <Icon.x width={15} height={15} /> Cancelar
                  </button>
                )}
                {r.estado === 'confirmada' && r.comprobante && (
                  <button className="btn-ghost" onClick={() => descargarComprobante(r.id, r.codigo)}
                    title={`Comprobante ${r.comprobante}`}>
                    <Icon.check width={15} height={15} /> PDF
                  </button>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
