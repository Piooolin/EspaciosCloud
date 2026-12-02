import { calcular } from './motor';
import { soles } from './Reservar';
import type { Tarifario } from './api';

/** RF-04 · Desglose del Tarifario calculado por MotorPrecios en el backend (el mismo que se cobra). */
export function DesgloseTarifa({ t, hora }: { t: Tarifario; hora: number }) {
  const f = (n: number) => (n >= 0 ? '+' : '−') + Math.abs(n).toFixed(4);
  const bruto = 1 + t.factorAntelacion + t.factorOcupacion + t.factorTipoHora;
  const acotado = Math.abs(bruto - t.factorTotal) > 0.00005;
  return (
    <div className="detalle">
      <p className="detalle__intro">
        Franja <b>{String(hora).padStart(2, '0')}:00</b> ·{' '}
        <span className={`slot__badge badge--${t.categoria}`}>{ETIQUETA[t.categoria]}</span>
      </p>
      <ol className="detalle__pasos">
        <li><span>Factor inicial</span><b>1.0000</b></li>
        <li><span>Antelación ({t.antelacionHoras ?? '—'} h)</span><b className="neg">{f(t.factorAntelacion)}</b></li>
        <li><span>Ocupación del día ({t.ocupacionPct ?? 0} %)</span><b className="pos">{f(t.factorOcupacion)}</b></li>
        <li><span>Tipo de hora ({ETIQUETA[t.categoria]})</span>
          <b className={t.factorTipoHora >= 0 ? 'pos' : 'neg'}>{t.factorTipoHora === 0 ? '0.0000' : f(t.factorTipoHora)}</b></li>
        {acotado && <li className="detalle__clamp"><span>Límite de seguridad [0.70 – 1.80]</span><b>{bruto < t.factorTotal ? '↑' : '↓'} {t.factorTotal.toFixed(4)}</b></li>}
        <li className="detalle__total"><span>Factor final</span><b>×{t.factorTotal.toFixed(4)}</b></li>
      </ol>
      <div className="detalle__formula">
        <span>S/ {soles(t.tarifaBase)}</span><span className="op">×</span><span>{t.factorTotal.toFixed(4)}</span>
        <span className="op">=</span><b>S/ {soles(t.tarifaFinal)}</b>
      </div>
    </div>
  );
}

const ETIQUETA = { valle: 'Valle', normal: 'Normal', pico: 'Pico' } as const;

export function DetallePrecio({
  base, antelacionHoras, ocupacionPct, hora,
}: {
  base: number; antelacionHoras: number; ocupacionPct: number; hora: number;
}) {
  const d = calcular(base, antelacionHoras, ocupacionPct, hora);
  const f = (n: number) => (n >= 0 ? '+' : '−') + Math.abs(n).toFixed(4);

  return (
    <div className="detalle">
      <p className="detalle__intro">
        Franja <b>{String(hora).padStart(2, '0')}:00</b> ·{' '}
        <span className={`slot__badge badge--${d.categoria}`}>{ETIQUETA[d.categoria]}</span>
      </p>

      <ol className="detalle__pasos">
        <li>
          <span>Factor inicial</span>
          <b>1.0000</b>
        </li>
        <li>
          <span>Antelación ({Math.round(antelacionHoras)} h){antelacionHoras >= 72 && ' — máx.'}</span>
          <b className="neg">{f(d.pasoAntelacion)}</b>
        </li>
        <li>
          <span>Ocupación ({ocupacionPct}%)</span>
          <b className="pos">{f(d.pasoOcupacion)}</b>
        </li>
        <li>
          <span>Tipo de hora ({ETIQUETA[d.categoria]})</span>
          <b className={d.pasoHora >= 0 ? 'pos' : 'neg'}>{d.pasoHora === 0 ? '0.0000' : f(d.pasoHora)}</b>
        </li>
        <li className="detalle__sub">
          <span>Factor bruto</span>
          <b>{d.factorBruto.toFixed(4)}</b>
        </li>
        {d.clamp && (
          <li className="detalle__clamp">
            <span>Límite de seguridad [0.70 – 1.80]</span>
            <b>{d.clamp === 'inferior' ? '↑ 0.7000' : '↓ 1.8000'}</b>
          </li>
        )}
        <li className="detalle__total">
          <span>Factor final</span>
          <b>×{d.factorExacto.toFixed(4)}</b>
        </li>
      </ol>

      <div className="detalle__formula">
        <span>S/ {soles(base)}</span>
        <span className="op">×</span>
        <span>{d.factorExacto.toFixed(4)}</span>
        <span className="op">=</span>
        <b>S/ {soles(d.precio)}</b>
      </div>

      <p className="detalle__nota">
        Mismo algoritmo del motor en el backend (NestJS). El factor se acota entre 0.70 y 1.80.
      </p>
    </div>
  );
}

/**
 * specs/004 · FR-025: el mismo Tarifario del backend explicado en palabras simples para el cliente
 * («¿Por qué este precio?»). El desglose técnico (DesgloseTarifa) sigue disponible en la confirmación.
 */
export function PrecioSimple({ t }: { t: Tarifario }) {
  const pct = (n: number) => {
    const v = Math.round(n * 100);
    return v === 0 ? 'sin cambio' : `${v > 0 ? '+' : '−'}${Math.abs(v)} %`;
  };
  const horas = t.antelacionHoras ?? 0;
  const anticipacion = horas >= 48 ? `${Math.floor(horas / 24)} días` : `${Math.round(horas)} horas`;
  const tipoHora = t.categoria === 'pico' ? 'Horario de más demanda'
    : t.categoria === 'valle' ? 'Horario tranquilo' : 'Horario regular';
  const bruto = 1 + t.factorAntelacion + t.factorOcupacion + t.factorTipoHora;
  const acotado = Math.abs(bruto - t.factorTotal) > 0.00005;
  const filas: [string, string, string][] = [
    [`Reservas con ${anticipacion} de anticipación`, pct(t.factorAntelacion), t.factorAntelacion < 0 ? 'baja' : ''],
    [`El día va ${t.ocupacionPct ?? 0} % ocupado`, pct(t.factorOcupacion), t.factorOcupacion > 0 ? 'sube' : ''],
    [tipoHora, pct(t.factorTipoHora), t.factorTipoHora > 0 ? 'sube' : t.factorTipoHora < 0 ? 'baja' : ''],
  ];
  return (
    <div className="precio-simple">
      <div className="precio-simple__fila precio-simple__fila--base">
        <span>Precio base de la cancha</span><b>S/ {soles(t.tarifaBase)}</b>
      </div>
      {filas.map(([txt, val, cls]) => (
        <div key={txt} className="precio-simple__fila">
          <span>{txt}</span><b className={cls}>{val}</b>
        </div>
      ))}
      {acotado && (
        <p className="precio-simple__nota">Aplicamos un tope: el precio nunca baja más de 30 % ni sube más de 80 %.</p>
      )}
      <div className="precio-simple__fila precio-simple__fila--total">
        <span>Pagas</span><b>S/ {soles(t.tarifaFinal)}</b>
      </div>
    </div>
  );
}
