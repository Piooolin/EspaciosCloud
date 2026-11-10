import { useEffect, useMemo, useState } from 'react';
import { Espacio, getEspacios } from './api';
import { Icon } from './icons';
import { tarifario } from './motor';
import { CurvaPrecios } from './CurvaPrecios';
import { Modal } from './Modal';
import { DetallePrecio } from './DetallePrecio';
import { Heatmap } from './Heatmap';
import { Comparador } from './Comparador';

function fechaPorDefecto(): string {
  const d = new Date();
  d.setDate(d.getDate() + 3);
  return d.toISOString().slice(0, 10);
}

/** Horas de antelación desde ahora hasta las 08:00 del día indicado. */
function antelacionDia(fecha: string): number {
  const [y, m, d] = fecha.split('-').map(Number);
  const ini = new Date(y, m - 1, d, 8, 0, 0, 0);
  return Math.max(0, (ini.getTime() - Date.now()) / 3_600_000);
}

export function AdminAnalisis() {
  const [espacios, setEspacios] = useState<Espacio[]>([]);
  const [espacioId, setEspacioId] = useState<number | null>(null);
  const [fecha, setFecha] = useState(fechaPorDefecto());
  const [ocupacion, setOcupacion] = useState(0);
  const [detalleHora, setDetalleHora] = useState<number | null>(null);

  useEffect(() => {
    getEspacios().then((e) => {
      setEspacios(e);
      if (e.length) setEspacioId(e[0].id);
    });
  }, []);

  const espacio = espacios.find((e) => e.id === espacioId);
  const antel = useMemo(() => antelacionDia(fecha), [fecha]);
  const franjas = useMemo(
    () => (espacio ? tarifario(espacio.tarifaBase, antel, ocupacion) : []),
    [espacio, antel, ocupacion],
  );

  return (
    <section aria-label="Análisis de tarifas">
      <div className="seccion-head">
        <div>
          <h2 className="seccion-titulo">Análisis de tarifas</h2>
          <p className="seccion-sub">Simula el motor de precios, revisa la curva del día y compara espacios. <span className="tag-pend">Simulación local · reportes planificados para la iteración C4</span></p>
        </div>
        <span className="resumen-pill"><Icon.shield width={15} height={15} /> Solo administrador</span>
      </div>

      {/* Curva + simulador */}
      <div className="card analisis-card">
        <div className="card__head">
          <h3><Icon.trend width={17} height={17} /> Curva de precios del día</h3>
          <div className="analisis__controles">
            <div className="control control--select control--mini">
              <Icon.tag className="control__icon" width={16} height={16} aria-hidden="true" />
              <select value={espacioId ?? ''} onChange={(e) => setEspacioId(Number(e.target.value))} aria-label="Espacio">
                {espacios.map((e) => (<option key={e.id} value={e.id}>{e.nombre}</option>))}
              </select>
            </div>
            <div className="control control--mini">
              <Icon.calendar className="control__icon" width={16} height={16} aria-hidden="true" />
              <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} aria-label="Fecha" />
            </div>
          </div>
        </div>
        {espacio && franjas.length ? (
          <>
            <CurvaPrecios franjas={franjas} onSelect={(h) => setDetalleHora(h)} />
            <div className="simulador">
              <div className="simulador__lbl">
                <Icon.gauge width={16} height={16} />
                <span>Simular ocupación del local</span>
                <b>{ocupacion}%</b>
              </div>
              <input className="simulador__range" type="range" min={0} max={100} step={1}
                value={ocupacion} onChange={(e) => setOcupacion(Number(e.target.value))}
                aria-label="Simular ocupación del local" />
              {ocupacion > 0 && (
                <button className="btn-ghost" onClick={() => setOcupacion(0)}>Restablecer</button>
              )}
            </div>
            <p className="analisis-card__nota">
              Haz clic en un punto de la curva para ver el desglose del cálculo (base × factor).
              Antelación estimada para la fecha: {Math.round(antel)} h.
            </p>
          </>
        ) : (
          <div className="card__pad"><p>Cargando…</p></div>
        )}
      </div>

      {/* Mapa de calor */}
      <div className="card analisis-card">
        <div className="card__head">
          <h3><Icon.grid width={17} height={17} /> Mapa de calor semanal</h3>
          <span className="analisis__hint">{espacio?.nombre}</span>
        </div>
        <div className="card__pad">
          {espacio ? <Heatmap tarifaBase={espacio.tarifaBase} ocupacionPct={ocupacion} /> : <p>Cargando…</p>}
          <p className="analisis-card__nota">
            Más oscuro/rojo = más caro. Los días lejanos son más baratos (mayor antelación);
            las bandas de mayor demanda (18–21h) y de menor demanda se distinguen por hora.
          </p>
        </div>
      </div>

      {/* Comparador */}
      <div className="card analisis-card">
        <div className="card__head">
          <h3><Icon.building width={17} height={17} /> Comparador de espacios</h3>
          <span className="analisis__hint">Misma fecha</span>
        </div>
        <div className="card__pad">
          <Comparador espacios={espacios} fecha={fecha} />
        </div>
      </div>

      {detalleHora != null && espacio && (
        <Modal titulo="¿Cómo se calculó este precio?" onClose={() => setDetalleHora(null)} ancho={440}>
          <DetallePrecio base={espacio.tarifaBase} antelacionHoras={antel}
            ocupacionPct={ocupacion} hora={detalleHora} />
        </Modal>
      )}
    </section>
  );
}
