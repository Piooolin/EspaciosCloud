import { useEffect, useMemo, useRef, useState } from 'react';
import { Espacio } from './api';
import { calcular, Categoria } from './motor';
import { soles } from './Reservar';

const HORAS = Array.from({ length: 14 }, (_, i) => i + 8);

function antelacionDia(fecha: string): number {
  const [y, m, d] = fecha.split('-').map(Number);
  const ini = new Date(y, m - 1, d, 8, 0, 0, 0);
  return Math.max(0, (ini.getTime() - Date.now()) / 3_600_000);
}

export function Comparador({ espacios, fecha }: { espacios: Espacio[]; fecha: string }) {
  const [sel, setSel] = useState<number[]>([]);
  const inited = useRef(false);

  useEffect(() => {
    if (!inited.current && espacios.length) {
      setSel(espacios.slice(0, 3).map((e) => e.id));
      inited.current = true;
    }
  }, [espacios]);

  function toggle(id: number) {
    setSel((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 4 ? [...prev, id] : prev,
    );
  }

  const elegidos = espacios.filter((e) => sel.includes(e.id));
  const antel = useMemo(() => antelacionDia(fecha), [fecha]);

  const filas = useMemo(() => {
    return HORAS.map((h) => {
      const celdas = elegidos.map((e) => calcular(e.tarifaBase, antel, 0, h));
      const precios = celdas.map((c) => c.precio);
      const minP = Math.min(...precios);
      return { hora: h, celdas, minP };
    });
  }, [elegidos, antel]);

  return (
    <div className="comparador">
      <div className="comparador__chips">
        {espacios.map((e) => (
          <button
            key={e.id}
            className={`comp-chip ${sel.includes(e.id) ? 'is-on' : ''}`}
            onClick={() => toggle(e.id)}
            aria-pressed={sel.includes(e.id)}
          >
            {e.nombre}
          </button>
        ))}
      </div>

      {elegidos.length === 0 ? (
        <p className="comparador__vacio">Selecciona al menos un espacio para comparar.</p>
      ) : (
        <div className="comparador__scroll">
          <table className="comparador__tabla">
            <thead>
              <tr>
                <th>Hora</th>
                {elegidos.map((e) => (
                  <th key={e.id}>
                    <span className="comparador__nom">{e.nombre}</span>
                    <small>base S/ {soles(e.tarifaBase)}</small>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filas.map((f) => (
                <tr key={f.hora}>
                  <th className="comparador__hora">{String(f.hora).padStart(2, '0')}:00</th>
                  {f.celdas.map((c, i) => (
                    <td
                      key={i}
                      className={`comparador__celda cat-${c.categoria as Categoria} ${c.precio === f.minP ? 'is-min' : ''}`}
                    >
                      S/ {soles(c.precio)}
                      {c.precio === f.minP && elegidos.length > 1 && <span className="comparador__best">↓</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="comparador__nota">
        Precios estimados con el motor para la fecha elegida (ocupación 0 %). El ↓ marca el más barato por franja.
      </p>
    </div>
  );
}
