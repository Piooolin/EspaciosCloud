import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Sede } from './sedes';

// specs/005 · Mapa real de OpenStreetMap con un pin por sede. Leaflet queda aislado en este archivo (plan D1).
// Las teselas se tiñen con CSS (gris en tema claro, invertidas en oscuro) para combinar con la marca (plan D2).
const TESELAS = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const ATRIBUCION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

export default function MapaSedes({
  sedes,
  activa = null,
  onElegir,
  alto = 420,
}: {
  sedes: Sede[];
  activa?: number | null;
  onElegir?: (espacioId: number) => void;
  alto?: number;
}) {
  const contenedor = useRef<HTMLDivElement>(null);
  const mapa = useRef<L.Map | null>(null);
  const pines = useRef(new Map<number, L.Marker>());
  const alElegir = useRef(onElegir);
  alElegir.current = onElegir;

  useEffect(() => {
    // FR-031: la rueda del ratón y el dedo siguen desplazando la página; el zoom se hace con los botones o con dos
    // dedos (en el celular el mapa no se arrastra con un dedo).
    const m = L.map(contenedor.current!, { scrollWheelZoom: false, zoomControl: true, dragging: !L.Browser.mobile });
    L.tileLayer(TESELAS, { attribution: ATRIBUCION, maxZoom: 19 }).addTo(m);

    for (const s of sedes) {
      const icono = L.divIcon({
        className: 'pin',
        html: `<span class="pin__gota"><b>${s.letra}</b></span>`,
        iconSize: [38, 48], iconAnchor: [19, 46], tooltipAnchor: [0, -44],
      });
      const marcador = L.marker([s.lat, s.lng], { icon: icono, title: `${s.nombre} · ${s.distrito}`, keyboard: true })
        .addTo(m)
        .bindTooltip(`<b>${s.nombre}</b><br>${s.direccion}`, { direction: 'top' });
      marcador.on('click', () => alElegir.current?.(s.espacioId));
      pines.current.set(s.espacioId, marcador);
    }
    if (sedes.length > 1) m.fitBounds(L.latLngBounds(sedes.map((s) => [s.lat, s.lng] as [number, number])), { padding: [48, 48] });
    else if (sedes.length === 1) m.setView([sedes[0].lat, sedes[0].lng], 15);
    mapa.current = m;

    return () => {
      pines.current.clear();
      m.remove();
      mapa.current = null;
    };
  }, []);

  // Resalta la sede elegida y centra el mapa en ella
  useEffect(() => {
    pines.current.forEach((p, id) => p.getElement()?.classList.toggle('is-activa', id === activa));
    const s = sedes.find((x) => x.espacioId === activa);
    if (s && sedes.length > 1) mapa.current?.flyTo([s.lat, s.lng], 15, { duration: 0.6 });
  }, [activa]);

  return (
    <div ref={contenedor} className="mapa" style={{ height: alto }}
      role="region" aria-label={sedes.length > 1 ? 'Mapa de las sedes' : `Mapa de ${sedes[0]?.nombre ?? 'la sede'}`} />
  );
}
