import { lazy, Suspense } from 'react';
import { Icon } from './icons';
import { Sede, comoLlegar } from './sedes';

// specs/005 · Leaflet se descarga solo cuando aparece un mapa, para no hacer más lenta la primera carga.
const MapaSedesDiferido = lazy(() => import('./MapaSedes'));

export function Mapa(props: { sedes: Sede[]; activa?: number | null; onElegir?: (espacioId: number) => void; alto?: number }) {
  return (
    <Suspense fallback={<div className="mapa mapa--cargando" style={{ height: props.alto ?? 420 }} aria-busy="true" />}>
      <MapaSedesDiferido {...props} />
    </Suspense>
  );
}

/** Dirección, horario y servicios de una sede (FR-029). */
export function FichaSede({ sede, accion }: { sede: Sede; accion?: React.ReactNode }) {
  return (
    <div className="ficha-sede">
      <p className="ficha-sede__fila"><Icon.mapPin width={17} height={17} />
        <span><b>{sede.direccion}, {sede.distrito}</b><small>{sede.referencia}</small></span></p>
      <p className="ficha-sede__fila"><Icon.clock width={17} height={17} /><span>{sede.horario}</span></p>
      <ul className="servicios" aria-label="Servicios">
        {sede.servicios.map((x) => <li key={x}><Icon.check width={13} height={13} /> {x}</li>)}
      </ul>
      <div className="ficha-sede__acciones">
        {accion}
        <a className="btn-ghost" href={comoLlegar(sede)} target="_blank" rel="noreferrer">
          <Icon.navigation width={15} height={15} /> Cómo llegar
        </a>
      </div>
    </div>
  );
}
