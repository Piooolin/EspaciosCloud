import { useEffect, useRef, useState } from 'react';

/** Anima un número de su valor previo al nuevo (count-up), respetando reduced-motion. */
export function NumeroAnimado({ value, dur = 450 }: { value: number; dur?: number }) {
  const [disp, setDisp] = useState(value);
  const from = useRef(value);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || from.current === value) {
      setDisp(value);
      from.current = value;
      return;
    }
    const ini = from.current;
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / dur);
      const e = 1 - Math.pow(1 - k, 3); // easeOutCubic
      setDisp(ini + (value - ini) * e);
      if (k < 1) raf = requestAnimationFrame(tick);
      else from.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, dur]);

  return <>{disp.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</>;
}
