import { useEffect, useMemo, useRef, useState } from 'react';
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
import { DesgloseTarifa, PrecioSimple } from './DetallePrecio';
import { Pago } from './Pago';
import { Icon } from './icons';
import { Usuario } from './sesion';
import { NumeroAnimado } from './NumeroAnimado';
import { Modal } from './Modal';
import { Comprobante, Recibo } from './Comprobante';
import { fotoCancha, precioDesde } from './fotos';
import { sedeDe } from './sedes';
import { Mapa, FichaSede } from './FichaSede';

// v3 (SDD 001): integrado con la API real — PantallaDisponibilidad (P01) + PantallaConfirmacion (P02)
// v4 (SDD 004): página pública de la cancha. Se elige día → momento del día → hora, mostrando pocas horas a la vez.
export const soles = (n: number) =>
  n.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function fechaLocal(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
function diaMas(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d;
}
const hh = (h: number) => `${String(h).padStart(2, '0')}:00`;

type Momento = 'manana' | 'tarde' | 'noche';
const MOMENTOS: { id: Momento; txt: string; rango: string; ico: (p: any) => JSX.Element; desde: number; hasta: number }[] = [
  { id: 'manana', txt: 'Mañana', rango: '8:00 – 12:00', ico: Icon.sunrise, desde: 8, hasta: 11 },
  { id: 'tarde', txt: 'Tarde', rango: '12:00 – 18:00', ico: Icon.sun, desde: 12, hasta: 17 },
  { id: 'noche', txt: 'Noche', rango: '18:00 – 22:00', ico: Icon.moon, desde: 18, hasta: 23 },
];
const momentoDe = (h: number): Momento => (h < 12 ? 'manana' : h < 18 ? 'tarde' : 'noche');

type Toast = { tipo: 'ok' | 'error'; texto: string };

export function Reservar({
  espacioId,
  usuario,
  pedirLogin,
  onCambiarCancha,
  onVolver,
  onReservaCreada,
}: {
  espacioId: number;
  usuario: Usuario | null;
  pedirLogin: () => void;
  onCambiarCancha: (id: number) => void;
  onVolver: () => void;
  onReservaCreada: () => void;
}) {
  const [espacios, setEspacios] = useState<Espacio[]>([]);
  const [fecha, setFecha] = useState<string>(fechaLocal(diaMas(1)));
  const [disp, setDisp] = useState<Disponibilidad | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const [cargando, setCargando] = useState(true);
  const [reservando, setReservando] = useState<number | null>(null);
  // Elección del cliente: momento del día, hora y si quiere ver todas las horas
  const [momento, setMomento] = useState<Momento | null>(null);
  const [verTodo, setVerTodo] = useState(false);
  const [seleccion, setSeleccion] = useState<number | null>(null);
  const [quiereReservar, setQuiereReservar] = useState(false);
  // PantallaConfirmacion (P02): precio mostrado + desglose del Tarifario; `previo` indica el curso 7a (E02)
  const [confirmar, setConfirmar] = useState<{ hora: number; precio: number; previo?: number; desglose: Tarifario } | null>(null);
  // E01 (curso 7b) y error de criterios (curso 2a)
  const [avisoE01, setAvisoE01] = useState<string | null>(null);
  const [errorBusqueda, setErrorBusqueda] = useState<string | null>(null);
  const [pendiente, setPendiente] = useState<{ reserva: ReservaPendiente; hora: number } | null>(null);
  const [recibo, setRecibo] = useState<Recibo | null>(null);
  const otraFecha = useRef<HTMLInputElement>(null);

  useEffect(() => {
    getEspacios().then(setEspacios).catch(() => undefined);
  }, []);

  async function cargar() {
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

  // Al cambiar de día se vuelve a elegir hora y momento
  useEffect(() => { setSeleccion(null); setMomento(null); cargar(); }, [espacioId, fecha]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(t);
  }, [toast]);

  const franjas = disp?.franjas ?? [];
  const libres = franjas.filter((f) => f.disponible);

  const mejorHora = useMemo(() => {
    if (!libres.length) return null;
    return libres.reduce((a, b) => (b.precio < a.precio ? b : a)).hora;
  }, [disp]);

  // Resumen por momento del día: horas libres y precio más bajo
  const resumen = useMemo(() => {
    const r = {} as Record<Momento, { libres: number; desde: number | null }>;
    for (const m of MOMENTOS) {
      const l = libres.filter((f) => momentoDe(f.hora) === m.id);
      r[m.id] = { libres: l.length, desde: l.length ? Math.min(...l.map((f) => f.precio)) : null };
    }
    return r;
  }, [disp]);

  // Se abre el momento que tiene la hora más barata del día
  const momentoActivo: Momento = momento ?? (mejorHora != null ? momentoDe(mejorHora) : 'tarde');

  const franjaSel = franjas.find((f) => f.hora === seleccion && f.disponible) ?? null;
  // Si la hora elegida se ocupó al recargar, se quita la selección
  useEffect(() => { if (seleccion != null && !franjaSel) setSeleccion(null); }, [disp]);

  const fechaLarga = useMemo(() => {
    const [y, m, d] = fecha.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('es-PE', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    });
  }, [fecha]);
  const fechaCorta = useMemo(() => {
    const [y, m, d] = fecha.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('es-PE', { weekday: 'short', day: 'numeric', month: 'short' });
  }, [fecha]);

  const dias = useMemo(() => Array.from({ length: 7 }, (_, i) => {
    const d = diaMas(i);
    return {
      valor: fechaLocal(d),
      arriba: i === 0 ? 'Hoy' : i === 1 ? 'Mañana' : d.toLocaleDateString('es-PE', { weekday: 'short' }).replace('.', ''),
      num: d.getDate(),
      mes: d.toLocaleDateString('es-PE', { month: 'short' }).replace('.', ''),
    };
  }), []);
  const fechaFuera = !dias.some((d) => d.valor === fecha);

  function abrirConfirmacion(f: Franja) {
    setAvisoE01(null);
    setConfirmar({ hora: f.hora, precio: f.precio, desglose: f.desglose });
  }

  function reservar() {
    if (!franjaSel) return;
    if (!usuario) {
      setQuiereReservar(true);
      pedirLogin();
      return;
    }
    abrirConfirmacion(franjaSel);
  }
  // FR-023: después de iniciar sesión se continúa con la hora que el cliente ya había elegido
  useEffect(() => {
    if (usuario && quiereReservar) {
      setQuiereReservar(false);
      if (franjaSel) abrirConfirmacion(franjaSel);
    }
  }, [usuario]);

  async function confirmarReserva() {
    if (!disp || !confirmar || !usuario) return;
    const { hora, precio } = confirmar;
    setReservando(hora);
    try {
      // v2: el backend recalcula la tarifa y registra la reserva PENDIENTE de pago (10 min)
      const reserva = await crearReserva(espacioId, fecha, hora, usuario.nombre, precio);
      setConfirmar(null);
      setSeleccion(null);
      setPendiente({ reserva, hora });
      onReservaCreada();
      await cargar();
    } catch (e: any) {
      if (e instanceof TarifaActualizada) {
        // Curso 7a (E02): la tarifa cambió; se muestra la nueva con su desglose y se pide confirmar de nuevo
        setConfirmar({ hora, precio: e.precio, previo: e.precioAnterior, desglose: e.desglose });
      } else if (e instanceof FranjaTomada) {
        // Curso 7b (E01): otro cliente tomó la franja; no se cobra nada y se muestran las horas actualizadas
        setConfirmar(null);
        setSeleccion(null);
        setAvisoE01(`Otra persona acaba de reservar las ${hh(hora)}. No se realizó ningún cobro; elige otra hora.`);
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
    if (!pendiente || !disp || !usuario) return;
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
    setToast({ tipo: 'ok', texto: 'Reserva cancelada. La hora quedó libre.' });
    cargar();
  }

  const espacio = disp?.espacio ?? espacios.find((e) => e.id === espacioId);
  const sede = sedeDe(espacioId);

  // Ficha de una hora (función de render, no componente: así el botón conserva el foco al elegirlo)
  function hora(f: Franja) {
    const ocupada = !f.disponible;
    const mejor = f.hora === mejorHora && !ocupada;
    const elegida = f.hora === seleccion && !ocupada;
    const etiqueta = ocupada ? (f.pasada ? 'Ya pasó' : 'Reservado')
      : mejor ? 'Mejor precio' : f.categoria === 'pico' ? 'Más demanda' : f.categoria === 'valle' ? 'Económico' : '';
    return (
      <button key={f.hora} className={`hora hora--${f.categoria} ${mejor ? 'hora--mejor' : ''} ${elegida ? 'is-sel' : ''}`}
        disabled={ocupada} aria-pressed={elegida}
        onClick={() => { setAvisoE01(null); setSeleccion(elegida ? null : f.hora); }}
        aria-label={ocupada ? `${hh(f.hora)} ${etiqueta}` : `${hh(f.hora)}, S/ ${soles(f.precio)}${etiqueta ? `, ${etiqueta}` : ''}`}>
        <span className="hora__h">{hh(f.hora)}</span>
        <span className="hora__p">{ocupada ? '—' : `S/ ${soles(f.precio)}`}</span>
        <span className="hora__tag">{etiqueta || ' '}</span>
      </button>
    );
  }

  const horasDe = (m: (typeof MOMENTOS)[number]) => franjas.filter((f) => f.hora >= m.desde && f.hora <= m.hasta);

  return (
    <div className={`cancha ${franjaSel ? 'cancha--con-barra' : ''}`}>
      <button className="volver" onClick={onVolver}><Icon.arrowLeft width={16} height={16} /> Todas las canchas</button>

      <section className="cancha-hero" style={{ backgroundImage: `url(${fotoCancha(espacioId)})` }}>
        <div className="cancha-hero__txt">
          {espacio && <span className="cancha-card__tipo">{espacio.tipo}</span>}
          <h1 className="display">{espacio?.nombre ?? 'Cancha'}</h1>
          {espacio && (
            <p><Icon.users width={16} height={16} /> Hasta {espacio.aforo} jugadores · Desde S/ {soles(precioDesde(espacio.tarifaBase))} la hora
              {sede && <> · <Icon.mapPin width={16} height={16} /> {sede.distrito}</>}</p>
          )}
        </div>
      </section>

      {espacios.length > 1 && (
        <div className="otras" role="group" aria-label="Cambiar de cancha">
          {espacios.map((e) => (
            <button key={e.id} className={`otra ${e.id === espacioId ? 'is-on' : ''}`} aria-pressed={e.id === espacioId}
              onClick={() => e.id !== espacioId && onCambiarCancha(e.id)}>
              {e.nombre.replace('Cancha Sintética ', 'Cancha ')} <small>{e.tipo}</small>
            </button>
          ))}
        </div>
      )}

      <h2 className="paso-titulo"><span>1</span> ¿Qué día juegas?</h2>
      <div className="dias" role="group" aria-label="Elige el día">
        {dias.map((d) => (
          <button key={d.valor} className={`dia ${fecha === d.valor ? 'is-on' : ''}`} aria-pressed={fecha === d.valor}
            onClick={() => setFecha(d.valor)}>
            <span className="dia__arriba">{d.arriba}</span>
            <b>{d.num}</b>
            <span className="dia__mes">{d.mes}</span>
          </button>
        ))}
        <label className={`dia dia--otra ${fechaFuera ? 'is-on' : ''}`}
          onClick={(e) => { e.preventDefault(); otraFecha.current?.showPicker?.(); otraFecha.current?.focus(); }}>
          <Icon.calendar width={18} height={18} />
          <span className="dia__mes">{fechaFuera ? fechaCorta : 'Otra fecha'}</span>
          <input ref={otraFecha} type="date" value={fecha} min={fechaLocal(new Date())} aria-label="Elegir otra fecha"
            onChange={(e) => e.target.value && setFecha(e.target.value)} />
        </label>
      </div>

      {avisoE01 && (
        <div className="alerta alerta--error" role="alert">
          <Icon.alert width={18} height={18} />
          <div><b>Esa hora ya no está disponible</b><span>{avisoE01}</span></div>
          <button className="toast__x" onClick={() => setAvisoE01(null)} aria-label="Cerrar aviso">×</button>
        </div>
      )}
      {errorBusqueda && (
        <div className="alerta alerta--warn" role="alert">
          <Icon.alert width={18} height={18} />
          <div><b>Revisa la fecha</b><span>{errorBusqueda}</span></div>
        </div>
      )}

      <div className="paso-titulo-fila">
        <h2 className="paso-titulo"><span>2</span> Elige la hora</h2>
        {!cargando && franjas.length > 0 && (
          <span className="resumen-dia">
            <b>{libres.length}</b> {libres.length === 1 ? 'hora libre' : 'horas libres'}
            {mejorHora != null && <> · la más barata a las <b>{hh(mejorHora)}</b></>}
          </span>
        )}
      </div>

      {cargando ? (
        <div className="horas" aria-busy="true">
          {Array.from({ length: 6 }).map((_, i) => (<div key={i} className="hora hora--skeleton" />))}
        </div>
      ) : !franjas.length ? (
        !errorBusqueda && (
          <section className="vacio">
            <Icon.calendar width={28} height={28} aria-hidden="true" />
            <p>No hay horarios para esta fecha.</p>
          </section>
        )
      ) : !libres.length ? (
        <section className="vacio">
          <Icon.calendar width={28} height={28} aria-hidden="true" />
          <p>Este día ya está completo. Prueba con otro día.</p>
        </section>
      ) : verTodo ? (
        MOMENTOS.map((m) => horasDe(m).length > 0 && (
          <section key={m.id} className="grupo" aria-label={m.txt}>
            <h3 className="grupo__titulo"><m.ico width={17} height={17} /> {m.txt} <small>{m.rango}</small></h3>
            <div className="horas">{horasDe(m).map((f) => hora(f))}</div>
          </section>
        ))
      ) : (
        <>
          <div className="momentos" role="tablist" aria-label="Momento del día">
            {MOMENTOS.map((m) => {
              const r = resumen[m.id];
              return (
                <button key={m.id} role="tab" aria-selected={momentoActivo === m.id}
                  className={`momento ${momentoActivo === m.id ? 'is-on' : ''}`} onClick={() => setMomento(m.id)}>
                  <m.ico width={20} height={20} />
                  <span className="momento__txt">{m.txt}</span>
                  <span className="momento__sub">
                    {r.libres ? <>{r.libres} libre{r.libres === 1 ? '' : 's'} · desde S/ {soles(r.desde!)}</> : 'Completo'}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="horas" role="tabpanel">
            {horasDe(MOMENTOS.find((m) => m.id === momentoActivo)!).map((f) => hora(f))}
          </div>
        </>
      )}

      {!cargando && libres.length > 0 && (
        <button className="ver-todo" onClick={() => setVerTodo((v) => !v)} aria-expanded={verTodo}>
          {verTodo ? 'Ver por momento del día' : 'Ver todos los horarios del día'}
          <Icon.chevronDown width={16} height={16} style={{ transform: verTodo ? 'rotate(180deg)' : undefined }} />
        </button>
      )}

      {franjaSel && (
        <details className="porque">
          <summary><Icon.tag width={16} height={16} /> ¿Por qué {hh(franjaSel.hora)} cuesta S/ {soles(franjaSel.precio)}?</summary>
          <PrecioSimple t={franjaSel.desglose} />
        </details>
      )}

      {sede && (
        <section className="donde" aria-label="Dónde queda">
          <h2 className="donde__titulo"><Icon.mapPin width={22} height={22} /> Dónde queda · {sede.nombre}</h2>
          <div className="donde__grid">
            <Mapa sedes={[sede]} alto={300} />
            <FichaSede sede={sede} />
          </div>
          <p className="nota-ficticia">Sede y dirección ficticias: esta es una demo de portafolio.</p>
        </section>
      )}

      <p className="pie">
        El precio de cada hora depende de cuántos días faltan, de la hora y de cuánta gente ya reservó ese día.
        El precio que aceptas es el que pagas.
      </p>

      {/* Barra fija de reserva */}
      {franjaSel && (
        <div className="barra-reserva" role="region" aria-label="Tu elección">
          <div className="barra-reserva__inner">
            <div className="barra-reserva__info">
              <span>{espacio?.nombre} · <span className="primera">{fechaCorta}</span></span>
              <b>{hh(franjaSel.hora)} – {hh(franjaSel.hora + 1)}</b>
            </div>
            <div className="barra-reserva__precio">
              <span>Total</span>
              <b>S/ <NumeroAnimado value={franjaSel.precio} /></b>
            </div>
            <button className="btn-lima barra-reserva__btn" onClick={reservar} disabled={reservando != null}>
              Reservar <Icon.arrowRight width={18} height={18} />
            </button>
          </div>
        </div>
      )}

      {/* Confirmación (v2: desglose del precio + aviso de tarifa actualizada) */}
      {confirmar && disp && (
        <Modal titulo="Confirmar reserva" onClose={() => setConfirmar(null)} ancho={480}>
          <div className="confirmar">
            {confirmar.previo != null && (
              <div className="alerta alerta--warn" role="alert">
                <Icon.alert width={18} height={18} />
                <div><b>El precio de esta hora se actualizó</b>
                  <span>Mientras revisabas, la ocupación del día subió a {confirmar.desglose.ocupacionPct} %. El precio pasó de
                    S/ {soles(confirmar.previo)} a S/ {soles(confirmar.precio)}. Confirma de nuevo para continuar.</span></div>
              </div>
            )}
            <dl className="confirmar__datos">
              <div><dt>Cancha</dt><dd>{disp.espacio.nombre}</dd></div>
              <div><dt>Fecha</dt><dd className="primera">{fechaLarga}</dd></div>
              <div><dt>Horario</dt><dd>{hh(confirmar.hora)} – {hh(confirmar.hora + 1)}</dd></div>
            </dl>
            <div className="confirmar__desglose">
              <PrecioSimple t={confirmar.desglose} />
              <details className="confirmar__tecnico">
                <summary>Ver cálculo detallado</summary>
                <DesgloseTarifa t={confirmar.desglose} hora={confirmar.hora} />
              </details>
            </div>
            <div className="confirmar__total">
              <span>Total a pagar</span>
              <b>{confirmar.previo != null && <span className="precio-previo">S/ {soles(confirmar.previo)}</span>}S/ {soles(confirmar.precio)}</b>
            </div>
            <p className="pago__nota"><Icon.clock width={14} height={14} /> Al confirmar, la hora queda separada a tu nombre por 10 minutos para que completes el pago.</p>
            <div className="confirmar__acciones">
              <button className="btn-ghost" onClick={() => setConfirmar(null)}>Elegir otra hora</button>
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
          cargar(); // la ocupación pudo cambiar mientras pagaba: horas con precios al día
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
    </div>
  );
}
