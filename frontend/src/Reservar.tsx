import { useEffect, useMemo, useState } from 'react';
import {
  Espacio,
  Disponibilidad,
  Franja,
  getEspacios,
  getDisponibilidad,
  crearReserva,
  cancelarReserva,
  ReservaPendiente,
  ResultadoPago,
  TarifaActualizada,
  FranjaTomada,
  ErrorApi,
  Tarifario,
} from './api';
import { DesgloseTarifa } from './DetallePrecio';
import { Pago } from './Pago';
import { Icon } from './icons';
import { Usuario } from './sesion';
import { NumeroAnimado } from './NumeroAnimado';
import { Modal } from './Modal';
import { Comprobante, Recibo } from './Comprobante';

function fechaLocal(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
function fechaPorDefecto(): string {
  const d = new Date();
  d.setDate(d.getDate() + 3);
  return fechaLocal(d);
}

// Etiquetas amigables para el cliente (sin jerga de yield management)
const ETIQUETA: Record<Franja['categoria'], string> = {
  valle: 'Económico', normal: 'Estándar', pico: 'Hora punta',
};

// v3 (SDD 001): integrado con la API real — PantallaDisponibilidad (P01) + PantallaConfirmacion (P02)
export const soles = (n: number) =>
  n.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

type Toast = { tipo: 'ok' | 'error'; texto: string };

export function Reservar({
  usuario,
  onReservaCreada,
}: {
  usuario: Usuario;
  onReservaCreada: () => void;
}) {
  const [espacios, setEspacios] = useState<Espacio[]>([]);
  const [espacioId, setEspacioId] = useState<number | null>(null);
  const [fecha, setFecha] = useState<string>(fechaPorDefecto());
  const [disp, setDisp] = useState<Disponibilidad | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const [cargando, setCargando] = useState(true);
  const [reservando, setReservando] = useState<number | null>(null);
  // PantallaConfirmacion (P02): precio mostrado + desglose del Tarifario; `previo` indica el curso 7a (E02)
  const [confirmar, setConfirmar] = useState<{ hora: number; precio: number; previo?: number; desglose: Tarifario } | null>(null);
  // E01 (curso 7b) y error de criterios (curso 2a)
  const [avisoE01, setAvisoE01] = useState<string | null>(null);
  const [errorBusqueda, setErrorBusqueda] = useState<string | null>(null);
  const [pendiente, setPendiente] = useState<{ reserva: ReservaPendiente; hora: number } | null>(null);
  const [recibo, setRecibo] = useState<Recibo | null>(null);

  useEffect(() => {
    getEspacios().then((e) => {
      setEspacios(e);
      if (e.length) setEspacioId(e[0].id);
    });
  }, []);

  async function cargar() {
    if (espacioId == null) return;
    setCargando(true);
    setErrorBusqueda(null);
    try {
      setDisp(await getDisponibilidad(espacioId, fecha));
    } catch (e: any) {
      setDisp(null);
      setErrorBusqueda(e instanceof ErrorApi ? e.message : 'No se pudo consultar la disponibilidad.');
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => { cargar(); }, [espacioId, fecha]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(t);
  }, [toast]);

  const franjas = disp?.franjas ?? [];

  async function confirmarReserva() {
    if (espacioId == null || !disp || !confirmar) return;
    const { hora, precio } = confirmar;
    setReservando(hora);
    try {
      // v2: el backend recalcula la tarifa y registra la reserva PENDIENTE de pago (10 min)
      const reserva = await crearReserva(espacioId, fecha, hora, usuario.nombre, precio);
      setConfirmar(null);
      setPendiente({ reserva, hora });
      onReservaCreada();
      await cargar();
    } catch (e: any) {
      if (e instanceof TarifaActualizada) {
        // Curso 7a (E02): la tarifa cambió; se muestra la nueva con su desglose y se pide confirmar de nuevo
        setConfirmar({ hora, precio: e.precio, previo: e.precioAnterior, desglose: e.desglose });
      } else if (e instanceof FranjaTomada) {
        // Curso 7b (E01): otro cliente tomó la franja; no se cobra nada y se muestra la grilla actualizada
        setConfirmar(null);
        setAvisoE01(`La franja de las ${String(hora).padStart(2, '0')}:00 acaba de ser reservada por otro cliente. No se realizó ningún cobro; elige otro horario en la grilla actualizada.`);
      } else {
        setConfirmar(null);
        setToast({ tipo: 'error', texto: e.message || 'No se pudo reservar' });
      }
      await cargar();
    } finally {
      setReservando(null);
    }
  }

  function pagado(res: ResultadoPago) {
    if (!pendiente || !disp) return;
    setRecibo({
      id: pendiente.reserva.id,
      numero: res.comprobante.numero,
      codigo: pendiente.reserva.codigo,
      espacio: disp.espacio.nombre, tipo: disp.espacio.tipo,
      fecha, hora: pendiente.hora, precio: pendiente.reserva.precio, cliente: usuario.nombre,
      emitido: new Date().toLocaleString('es-PE'),
      pago: `${res.detalle} · Op. ${res.nroOperacion}`,
    });
    setPendiente(null);
    onReservaCreada();
    cargar();
  }

  async function cancelarPendiente() {
    if (!pendiente) return;
    await cancelarReserva(pendiente.reserva.id).catch(() => undefined);
    setPendiente(null);
    setToast({ tipo: 'ok', texto: 'Reserva cancelada. La franja quedó libre.' });
    cargar();
  }

  const espacioSel = espacios.find((e) => e.id === espacioId);

  const stats = useMemo(() => {
    if (!franjas.length) return null;
    const precios = franjas.map((f) => f.precio);
    return {
      min: Math.min(...precios),
      max: Math.max(...precios),
      libres: franjas.filter((f) => f.disponible).length,
      total: franjas.length,
    };
  }, [disp]);

  const mejorHora = useMemo(() => {
    const libres = franjas.filter((f) => f.disponible);
    if (!libres.length) return null;
    return libres.reduce((a, b) => (b.precio < a.precio ? b : a)).hora;
  }, [disp]);

  const fechaLarga = useMemo(() => {
    const [y, m, d] = fecha.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('es-PE', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    });
  }, [fecha]);

  return (
    <>
      <section className="panel" aria-label="Elige cancha y fecha">
        <div className="field field--grow">
          <label htmlFor="espacio">Cancha / espacio</label>
          <div className="control control--select">
            <Icon.tag className="control__icon" width={18} height={18} aria-hidden="true" />
            <select id="espacio" value={espacioId ?? ''} onChange={(e) => setEspacioId(Number(e.target.value))}>
              {espacios.map((e) => (<option key={e.id} value={e.id}>{e.nombre} — {e.tipo}</option>))}
            </select>
          </div>
        </div>
        <div className="field">
          <label htmlFor="fecha">Fecha de juego</label>
          <div className="control">
            <Icon.calendar className="control__icon" width={18} height={18} aria-hidden="true" />
            <input id="fecha" type="date" value={fecha} min={fechaLocal(new Date())} onChange={(e) => setFecha(e.target.value)} />
          </div>
        </div>
      </section>

      <p className="fecha-larga">
        <Icon.calendar width={15} height={15} aria-hidden="true" />
        <span style={{ textTransform: 'capitalize' }}>{fechaLarga}</span>
        {espacioSel && <><span className="fecha-larga__sep">·</span><span>Capacidad {espacioSel.aforo}</span></>}
        {stats && <><span className="fecha-larga__sep">·</span>
          <span><b>{stats.libres}</b> horario{stats.libres === 1 ? '' : 's'} disponible{stats.libres === 1 ? '' : 's'}</span></>}
      </p>

      <div className="leyenda-bar">
        <div className="leyenda">
          <span className="chip chip--valle"><i /> Económico</span>
          <span className="chip chip--normal"><i /> Estándar</span>
          <span className="chip chip--pico"><i /> Hora punta</span>
        </div>
        {stats && (
          <span className="rango">Desde <b>S/ {soles(stats.min)}</b> hasta <b>S/ {soles(stats.max)}</b></span>
        )}
      </div>

      {avisoE01 && (
        <div className="alerta alerta--error" role="alert">
          <Icon.alert width={18} height={18} />
          <div><b>Esa franja ya no está disponible</b><span>{avisoE01}</span></div>
          <button className="toast__x" onClick={() => setAvisoE01(null)} aria-label="Cerrar aviso">×</button>
        </div>
      )}
      {errorBusqueda && (
        <div className="alerta alerta--warn" role="alert">
          <Icon.alert width={18} height={18} />
          <div><b>Revisa la fecha</b><span>{errorBusqueda}</span></div>
        </div>
      )}

      {cargando ? (
        <section className="grilla" aria-busy="true">
          {Array.from({ length: 12 }).map((_, i) => (<div key={i} className="slot slot--skeleton" />))}
        </section>
      ) : franjas.length ? (
        <section className="grilla" aria-label="Horarios disponibles">
          {franjas.map((f, i) => {
            const ocupada = !f.disponible;
            const pasada = !!f.pasada;
            const enCurso = reservando === f.hora;
            const mejor = mejorHora === f.hora && !ocupada;
            const ahorro = stats ? stats.max - f.precio : 0;
            return (
              <article key={f.hora} className={`slot slot--${f.categoria} ${ocupada ? 'is-ocupada' : ''}`}
                style={{ animationDelay: `${Math.min(i, 13) * 28}ms` }}>
                {mejor && <span className="slot__mejor">Mejor precio</span>}
                <header className="slot__head">
                  <span className="slot__hora">{String(f.hora).padStart(2, '0')}:00</span>
                  <span className={`slot__badge badge--${f.categoria}`}>{ETIQUETA[f.categoria]}</span>
                </header>
                <div className="slot__precio">
                  <span className="slot__sym">S/</span>
                  <span className="slot__num"><NumeroAnimado value={f.precio} /></span>
                </div>
                {ahorro >= 1 && !ocupada
                  ? <p className="slot__ahorro"><Icon.trend width={12} height={12} /> Ahorras S/ {soles(ahorro)}</p>
                  : <p className="slot__ahorro slot__ahorro--none">{ocupada ? '' : 'Horario de mayor demanda'}</p>}
                <button className="btn" disabled={ocupada || enCurso}
                  onClick={() => { setAvisoE01(null); setConfirmar({ hora: f.hora, precio: f.precio, desglose: f.desglose }); }}
                  aria-label={pasada ? `Horario de las ${f.hora}:00 ya pasó` : ocupada ? `Horario de las ${f.hora}:00 reservado`
                    : `Reservar ${f.hora}:00 por S/ ${soles(f.precio)}`}>
                  {pasada ? 'Ya pasó' : ocupada ? 'Reservado' : enCurso ? 'Reservando…' : 'Reservar'}
                </button>
              </article>
            );
          })}
        </section>
      ) : (
        <section className="vacio">
          <Icon.calendar width={28} height={28} aria-hidden="true" />
          <p>No hay horarios disponibles para esta fecha.</p>
        </section>
      )}

      <footer className="pie">
        Los precios pueden variar según la hora y la anticipación con que reserves. Reservando
        con más días de anticipación y en horarios de menor demanda consigues mejores precios.
      </footer>

      {/* Confirmación (v2: desglose del precio + aviso de tarifa actualizada) */}
      {confirmar && disp && (
        <Modal titulo="Confirmar reserva" onClose={() => setConfirmar(null)} ancho={480}>
          <div className="confirmar">
            {confirmar.previo != null && (
              <div className="alerta alerta--warn" role="alert">
                <Icon.alert width={18} height={18} />
                <div><b>El precio de esta franja se actualizó</b>
                  <span>Mientras revisabas, la ocupación del día subió a {confirmar.desglose.ocupacionPct} %. El precio pasó de
                    S/ {soles(confirmar.previo)} a S/ {soles(confirmar.precio)}. Confirma de nuevo para continuar.</span></div>
              </div>
            )}
            <dl className="confirmar__datos">
              <div><dt>Cancha</dt><dd>{disp.espacio.nombre}</dd></div>
              <div><dt>Fecha</dt><dd style={{ textTransform: 'capitalize' }}>{fechaLarga}</dd></div>
              <div><dt>Horario</dt><dd>{String(confirmar.hora).padStart(2, '0')}:00 – {String(confirmar.hora + 1).padStart(2, '0')}:00</dd></div>
            </dl>
            <div className="confirmar__desglose">
              <DesgloseTarifa t={confirmar.desglose} hora={confirmar.hora} />
            </div>
            <div className="confirmar__total">
              <span>Total a pagar</span>
              <b>{confirmar.previo != null && <span className="precio-previo">S/ {soles(confirmar.previo)}</span>}S/ {soles(confirmar.precio)}</b>
            </div>
            <p className="pago__nota"><Icon.clock width={14} height={14} /> Al confirmar, la franja queda reservada a tu nombre por 10 minutos para que completes el pago.</p>
            <div className="confirmar__acciones">
              <button className="btn-ghost" onClick={() => setConfirmar(null)}>Elegir otra franja</button>
              <button className="btn btn--primary" disabled={reservando != null} onClick={confirmarReserva}>
                {reservando != null ? 'Procesando…' : 'Confirmar y pagar'}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Pago (v2: PantallaPago con pasarela, plazo de 10 minutos y cursos alternos) */}
      {pendiente && disp && (
        <Modal titulo="Pagar reserva" onClose={() => {
          setPendiente(null);
          onReservaCreada();
          setToast({ tipo: 'ok', texto: 'Tu reserva quedó pendiente de pago. Puedes pagarla desde «Mis reservas» antes de que venza.' });
          cargar(); // la ocupación pudo cambiar mientras pagaba: grilla con precios al día
        }} ancho={480}>
          <Pago reserva={pendiente.reserva} espacio={disp.espacio.nombre} fechaLarga={fechaLarga} hora={pendiente.hora}
            onPagado={pagado} onCancelar={cancelarPendiente}
            onBuscarOtra={() => { setPendiente(null); cargar(); }} />
        </Modal>
      )}

      {/* Comprobante */}
      {recibo && (
        <Modal titulo="¡Reserva confirmada!" onClose={() => setRecibo(null)} ancho={420}>
          <Comprobante recibo={recibo} onClose={() => setRecibo(null)} />
        </Modal>
      )}

      {toast && (
        <div className={`toast toast--${toast.tipo}`} role="status" aria-live="polite">
          <span className="toast__ico">
            {toast.tipo === 'ok' ? <Icon.check width={18} height={18} /> : <Icon.alert width={18} height={18} />}
          </span>
          <span>{toast.texto}</span>
          <button className="toast__x" onClick={() => setToast(null)} aria-label="Cerrar aviso">×</button>
        </div>
      )}
    </>
  );
}
