import { useMemo } from 'react';
import { calcular } from './motor';
import { soles } from './Reservar';

const HORAS = Array.from({ length: 14 }, (_, i) => i + 8); // 08..21

/** Horas de antelación desde ahora hasta las 08:00 del día indicado. */
function antelacionDia(base: Date): number {
  const ini = new Date(base);
  ini.setHours(8, 0, 0, 0);
  return Math.max(0, (ini.getTime() - Date.now()) / 3_600_000);
}

function colorPrecio(t: number): string {
  // t ∈ [0,1] → verde (barato) a rojo (caro)
  const h = 145 - t * 133;
  return `hsl(${h.toFixed(0)} 64% 45%)`;
}

export function Heatmap({ tarifaBase, ocupacionPct = 0 }: { tarifaBase: number; ocupacionPct?: number }) {
  const { dias, celdas, min, max } = useMemo(() => {
    const hoy = new Date();
    const dias = Array.from({ length: 7 }, (_, d) => {
      const fecha = new Date(hoy);
      fecha.setDate(hoy.getDate() + d);
      return fecha;
    });
    const celdas = dias.map((fecha) => {
      const antel = antelacionDia(fecha);
      return HORAS.map((h) => calcular(tarifaBase, antel, ocupacionPct, h).precio);
    });
    const planos = celdas.flat();
    return { dias, celdas, min: Math.min(...planos), max: Math.max(...planos) };
  }, [tarifaBase, ocupacionPct]);

  const norm = (p: number) => (max === min ? 0.5 : (p - min) / (max - min));

  return (
    <div className="heatmap">
      <div className="heatmap__scroll">
        <table className="heatmap__tabla">
          <thead>
            <tr>
              <th className="heatmap__esq">Hora</th>
              {dias.map((d, i) => (
                <th key={i} className="heatmap__dia">
                  <span>{d.toLocaleDateString('es-PE', { weekday: 'short' })}</span>
                  <b>{d.getDate()}</b>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {HORAS.map((h, hi) => (
              <tr key={h}>
                <th className="heatmap__hora">{String(h).padStart(2, '0')}h</th>
                {dias.map((d, di) => {
                  const p = celdas[di][hi];
                  const t = norm(p);
                  return (
                    <td
                      key={di}
                      className="heatmap__celda"
                      style={{ background: colorPrecio(t) }}
                      title={`${d.toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'short' })} · ${String(h).padStart(2, '0')}:00 — S/ ${soles(p)}`}
                    >
                      {soles(p)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="heatmap__leyenda">
        <span>S/ {soles(min)}</span>
        <i className="heatmap__escala" />
        <span>S/ {soles(max)}</span>
      </div>
    </div>
  );
}
