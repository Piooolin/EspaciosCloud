import { useState } from 'react';
import { Icon } from './icons';
import { soles } from './Reservar';

interface EspacioAdmin {
  nombre: string;
  tipo: string;
  base: number;
  aforo: number;
  estado: 'activo' | 'pausado';
}

const ESPACIOS: EspacioAdmin[] = [
  { nombre: 'Cancha Sintética A', tipo: 'Fútbol 7', base: 80, aforo: 14, estado: 'activo' },
  { nombre: 'Cancha Sintética B', tipo: 'Fútbol 5', base: 60, aforo: 10, estado: 'activo' },
  { nombre: 'Cancha Sintética C', tipo: 'Fútbol 8', base: 95, aforo: 16, estado: 'activo' },
  { nombre: 'Cancha Sintética D', tipo: 'Fútbol 6', base: 70, aforo: 12, estado: 'pausado' },
];

const KPIS = [
  { ico: <Icon.wallet width={18} height={18} />, cls: 'kpi__ico--base', label: 'Ingresos estimados (hoy)', value: 'S/ 1,284.50' },
  { ico: <Icon.gauge width={18} height={18} />, cls: 'kpi__ico--occ', label: 'Ocupación media', value: '63%' },
  { ico: <Icon.calendarCheck width={18} height={18} />, cls: 'kpi__ico--free', label: 'Reservas hoy', value: '28' },
  { ico: <Icon.trend width={18} height={18} />, cls: 'kpi__ico--time', label: 'Ticket promedio', value: 'S/ 71.30' },
];

export function AdminPanel() {
  // Reglas del motor (mock, editable solo en UI)
  const [antelacion, setAntelacion] = useState(20);
  const [ocupacion, setOcupacion] = useState(50);
  const [valle, setValle] = useState(15);
  const [pico, setPico] = useState(25);

  return (
    <section aria-label="Panel de administración">
      <div className="seccion-head">
        <div>
          <h2 className="seccion-titulo">Panel de administración</h2>
          <p className="seccion-sub">Configura espacios y las reglas del motor de precios. <span className="tag-pend">Datos de ejemplo · módulo planificado para la iteración C3</span></p>
        </div>
        <span className="resumen-pill"><Icon.shield width={15} height={15} /> Rol Administrador</span>
      </div>

      {/* KPIs del negocio */}
      <section className="kpis kpis--admin">
        {KPIS.map((k) => (
          <article className="kpi" key={k.label}>
            <span className={`kpi__ico ${k.cls}`}>{k.ico}</span>
            <div><span className="kpi__label">{k.label}</span>
              <span className="kpi__value">{k.value}</span></div>
          </article>
        ))}
      </section>

      {/* Gráficos */}
      <section className="admin-charts">
        <div className="card">
          <div className="card__head">
            <h3><Icon.wallet width={17} height={17} /> Ingresos por hora</h3>
            <span className="analisis__hint">Hoy · S/</span>
          </div>
          <div className="card__pad"><BarrasIngresos /></div>
        </div>
        <div className="card">
          <div className="card__head">
            <h3><Icon.gauge width={17} height={17} /> Ocupación semanal</h3>
            <span className="analisis__hint">Promedio diario · %</span>
          </div>
          <div className="card__pad"><LineaOcupacion /></div>
        </div>
      </section>

      <div className="admin-grid">
        {/* Tabla de espacios */}
        <div className="card">
          <div className="card__head">
            <h3><Icon.building width={17} height={17} /> Espacios</h3>
            <button className="btn-ghost">+ Nuevo</button>
          </div>
          <div className="tabla-wrap">
            <table className="tabla">
              <thead>
                <tr><th>Espacio</th><th>Tipo</th><th className="num">Tarifa base</th><th className="num">Aforo</th><th>Estado</th></tr>
              </thead>
              <tbody>
                {ESPACIOS.map((e) => (
                  <tr key={e.nombre}>
                    <td className="td-strong">{e.nombre}</td>
                    <td>{e.tipo}</td>
                    <td className="num">S/ {soles(e.base)}</td>
                    <td className="num">{e.aforo}</td>
                    <td>
                      <span className={`est ${e.estado === 'activo' ? 'est--ok' : 'est--cancel'}`}>
                        {e.estado === 'activo' ? 'Activo' : 'Pausado'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Reglas del motor */}
        <div className="card">
          <div className="card__head">
            <h3><Icon.sliders width={17} height={17} /> Reglas del motor de precios</h3>
          </div>
          <div className="reglas">
            <Regla label="Descuento máx. por antelación" valor={antelacion} set={setAntelacion} max={40} color="var(--valle)" />
            <Regla label="Recargo máx. por ocupación" valor={ocupacion} set={setOcupacion} max={80} color="var(--pico)" />
            <Regla label="Incentivo hora valle" valor={valle} set={setValle} max={40} color="var(--valle)" />
            <Regla label="Recargo hora pico" valor={pico} set={setPico} max={50} color="var(--pico)" />
            <div className="reglas__rango">
              <Icon.shield width={15} height={15} />
              Factor acotado entre <b>0.70</b> y <b>1.80</b> (restricción de seguridad)
            </div>
            <button className="btn btn--primary btn--block" type="button">Guardar reglas</button>
            <p className="reglas__nota">Demo sin backend — los cambios no se persisten.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Regla({
  label, valor, set, max, color,
}: { label: string; valor: number; set: (n: number) => void; max: number; color: string }) {
  return (
    <label className="regla">
      <div className="regla__top">
        <span>{label}</span>
        <b style={{ color }}>{valor}%</b>
      </div>
      <input type="range" min={0} max={max} value={valor}
        onChange={(e) => set(Number(e.target.value))}
        style={{ accentColor: color }} />
    </label>
  );
}

/* ---- Gráfico de barras: ingresos por hora (mock) ---- */
const INGRESOS: { h: number; v: number }[] = [
  8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21,
].map((h, i) => ({ h, v: [70, 60, 55, 65, 95, 110, 80, 75, 100, 130, 200, 260, 300, 240][i] }));

function BarrasIngresos() {
  const W = 340, H = 160, ml = 34, mr = 8, mt = 12, mb = 22;
  const pw = W - ml - mr, ph = H - mt - mb;
  const max = Math.max(...INGRESOS.map((d) => d.v));
  const bw = (pw / INGRESOS.length) * 0.62;
  const color = (h: number) =>
    [18, 19, 20, 21].includes(h) ? 'var(--pico)' : [8, 9, 10, 14, 15].includes(h) ? 'var(--valle)' : 'var(--normal)';
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mini-chart" role="img" aria-label="Ingresos por hora del día">
      {[0, 0.5, 1].map((k) => {
        const gy = mt + ph - k * ph;
        return (
          <g key={k}>
            <line x1={ml} y1={gy} x2={W - mr} y2={gy} className="curva__grid" />
            <text x={ml - 6} y={gy + 4} textAnchor="end" className="curva__ylabel">{Math.round(max * k)}</text>
          </g>
        );
      })}
      {INGRESOS.map((d, i) => {
        const x = ml + (pw / INGRESOS.length) * (i + 0.5);
        const bh = (d.v / max) * ph;
        return (
          <g key={d.h}>
            <rect x={x - bw / 2} y={mt + ph - bh} width={bw} height={bh} rx={3} fill={color(d.h)}>
              <title>{String(d.h).padStart(2, '0')}:00 — S/ {d.v}</title>
            </rect>
            {i % 2 === 0 && <text x={x} y={H - 6} textAnchor="middle" className="curva__xlabel">{d.h}h</text>}
          </g>
        );
      })}
    </svg>
  );
}

/* ---- Gráfico de línea: ocupación semanal (mock) ---- */
const OCUPACION = [
  { d: 'Lun', v: 48 }, { d: 'Mar', v: 55 }, { d: 'Mié', v: 60 }, { d: 'Jue', v: 63 },
  { d: 'Vie', v: 78 }, { d: 'Sáb', v: 88 }, { d: 'Dom', v: 52 },
];

function LineaOcupacion() {
  const W = 340, H = 160, ml = 30, mr = 12, mt = 14, mb = 22;
  const pw = W - ml - mr, ph = H - mt - mb;
  const x = (i: number) => ml + (i * pw) / (OCUPACION.length - 1);
  const y = (v: number) => mt + ph - (v / 100) * ph;
  const linea = OCUPACION.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ');
  const area = `${linea} L${x(OCUPACION.length - 1)},${mt + ph} L${x(0)},${mt + ph} Z`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mini-chart" role="img" aria-label="Ocupación promedio por día de la semana">
      <defs>
        <linearGradient id="occFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--brand-2)" stopOpacity="0.25" />
          <stop offset="100%" stopColor="var(--brand-2)" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      {[0, 50, 100].map((v) => (
        <g key={v}>
          <line x1={ml} y1={y(v)} x2={W - mr} y2={y(v)} className="curva__grid" />
          <text x={ml - 6} y={y(v) + 4} textAnchor="end" className="curva__ylabel">{v}</text>
        </g>
      ))}
      <path d={area} fill="url(#occFill)" />
      <path d={linea} className="curva__line" fill="none" />
      {OCUPACION.map((p, i) => (
        <g key={p.d}>
          <circle cx={x(i)} cy={y(p.v)} r={4} fill="var(--brand-2)" className="curva__dot">
            <title>{p.d} — {p.v}%</title>
          </circle>
          <text x={x(i)} y={H - 6} textAnchor="middle" className="curva__xlabel">{p.d}</text>
        </g>
      ))}
    </svg>
  );
}
