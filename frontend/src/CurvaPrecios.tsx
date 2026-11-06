import { useMemo, useState } from 'react';
import { FranjaSim } from './motor';

const COLOR: Record<string, string> = {
  valle: 'var(--valle)',
  normal: 'var(--normal)',
  pico: 'var(--pico)',
};

export function CurvaPrecios({
  franjas,
  onSelect,
}: {
  franjas: FranjaSim[];
  onSelect?: (hora: number) => void;
}) {
  const [hover, setHover] = useState<number | null>(null);

  const W = 720, H = 230;
  const ml = 46, mr = 16, mt = 18, mb = 30;
  const pw = W - ml - mr, ph = H - mt - mb;

  const { pts, ticks, min, max } = useMemo(() => {
    const precios = franjas.map((f) => f.precio);
    const lo = Math.min(...precios), hi = Math.max(...precios);
    const pad = Math.max(2, (hi - lo) * 0.18) || 5;
    const min = Math.floor((lo - pad) / 5) * 5;
    const max = Math.ceil((hi + pad) / 5) * 5;
    const x = (i: number) => ml + (franjas.length === 1 ? pw / 2 : (i * pw) / (franjas.length - 1));
    const y = (v: number) => mt + ph - ((v - min) / (max - min)) * ph;
    const pts = franjas.map((f, i) => ({ ...f, cx: x(i), cy: y(f.precio) }));
    const ticks = Array.from({ length: 4 }, (_, k) => {
      const v = min + ((max - min) * k) / 3;
      return { v: Math.round(v), gy: y(v) };
    });
    return { pts, ticks, min, max };
  }, [franjas]);

  if (!pts.length) return null;

  const linePath = pts.map((p, i) => `${i ? 'L' : 'M'}${p.cx.toFixed(1)},${p.cy.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L${pts[pts.length - 1].cx.toFixed(1)},${mt + ph} L${pts[0].cx.toFixed(1)},${mt + ph} Z`;
  const act = hover != null ? pts[hover] : null;

  return (
    <div className="curva">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="curva__svg"
        role="img"
        aria-label={`Curva de precios del día, de S/ ${min} a S/ ${max} según la hora.`}
        onMouseLeave={() => setHover(null)}
      >
        <defs>
          <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--brand-2)" stopOpacity="0.28" />
            <stop offset="100%" stopColor="var(--brand-2)" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* gridlines + eje Y */}
        {ticks.map((t) => (
          <g key={t.v}>
            <line x1={ml} y1={t.gy} x2={W - mr} y2={t.gy} className="curva__grid" />
            <text x={ml - 8} y={t.gy + 4} className="curva__ylabel" textAnchor="end">S/ {t.v}</text>
          </g>
        ))}

        <path d={areaPath} fill="url(#areaFill)" />
        <path d={linePath} className="curva__line" fill="none" />

        {/* guía hover */}
        {act && <line x1={act.cx} y1={mt} x2={act.cx} y2={mt + ph} className="curva__guide" />}

        {/* puntos + zonas de interacción */}
        {pts.map((p, i) => (
          <g key={p.hora}>
            <circle
              cx={p.cx} cy={p.cy} r={hover === i ? 6 : 4}
              fill={COLOR[p.categoria]} className="curva__dot"
            />
            {i % 2 === 0 && (
              <text x={p.cx} y={H - 8} className="curva__xlabel" textAnchor="middle">
                {String(p.hora).padStart(2, '0')}h
              </text>
            )}
            <rect
              x={p.cx - pw / (pts.length * 2)} y={mt}
              width={pw / pts.length} height={ph}
              fill="transparent" style={{ cursor: onSelect ? 'pointer' : 'default' }}
              onMouseEnter={() => setHover(i)}
              onClick={() => onSelect?.(p.hora)}
            />
          </g>
        ))}

        {/* tooltip */}
        {act && (
          <g transform={`translate(${Math.min(Math.max(act.cx, ml + 42), W - mr - 42)}, ${Math.max(act.cy - 16, mt + 14)})`}>
            <rect x={-42} y={-26} width={84} height={24} rx={6} className="curva__tip" />
            <text x={0} y={-9} textAnchor="middle" className="curva__tiptxt">
              {String(act.hora).padStart(2, '0')}:00 · S/ {act.precio.toFixed(2)}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}
