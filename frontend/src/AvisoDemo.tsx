import { useEffect, useState } from 'react';
import { BASE } from './api';

// T047 · HU6: la demo pública se identifica como simulada en todas las pantallas.
// specs/003 · El plan gratuito de Azure apaga la API sin visitas: al abrir la página se la despierta
// y, si tarda más de 3 s, se avisa para que el visitante no piense que la demo está caída.
export function AvisoDemo() {
  const [despertando, setDespertando] = useState(false);

  useEffect(() => {
    let listo = false;
    const t = setTimeout(() => { if (!listo) setDespertando(true); }, 3000);
    fetch(`${BASE}/espacios`)
      .catch(() => undefined)
      .finally(() => { listo = true; clearTimeout(t); setDespertando(false); });
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="aviso-demo" role="note">
      <b>Demo de portafolio</b>
      <span>Los pagos son simulados: no se cobra nada. Usa la tarjeta de prueba 4111 1111 1111 1111.</span>
      {despertando && (
        <span className="aviso-demo__despertando" role="status">
          Encendiendo el servidor gratuito de la demo; puede tardar hasta un minuto…
        </span>
      )}
    </div>
  );
}
