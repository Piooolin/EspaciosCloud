import { useEffect, useState } from 'react';
import { Espacio, getEspacios } from './api';
import { Icon } from './icons';
import { foto, fotoCancha, precioDesde } from './fotos';
import { soles } from './Reservar';
import { SEDES, sedeDe } from './sedes';
import { Mapa, FichaSede } from './FichaSede';
import { SeccionContacto } from './Contacto';

// specs/004 · HU8: portada pública. El visitante ve canchas, fotos y precios sin iniciar sesión.
const PANELES = ['jugador-noche.jpg', 'balon-luces.jpg', 'jugada-pies.jpg'];

const PASOS = [
  { n: '01', t: 'Elige cancha y hora', d: 'Mira los horarios libres de los próximos días y el precio de cada hora.' },
  { n: '02', t: 'Confirma y paga', d: 'La hora queda separada a tu nombre 10 minutos mientras pagas con tarjeta o Yape.' },
  { n: '03', t: 'Juega', d: 'Recibes tu comprobante al instante. Solo muéstralo al llegar.' },
];

const CONSEJOS = [
  { ico: <Icon.calendar width={22} height={22} />, t: 'Reserva con tiempo',
    d: 'Mientras más días faltan para el partido, más baja el precio.' },
  { ico: <Icon.sunrise width={22} height={22} />, t: 'Elige horas tranquilas',
    d: 'Las mañanas y la primera tarde son más económicas. De 18:00 a 22:00 hay más demanda.' },
  { ico: <Icon.users width={22} height={22} />, t: 'Gánale a la gente',
    d: 'Cuando un día se va llenando, sus horas suben. El precio que aceptas es el que pagas.' },
];

export function Portada({ onElegir }: { onElegir: (id: number) => void }) {
  const [espacios, setEspacios] = useState<Espacio[] | null>(null);
  const [error, setError] = useState(false);
  // Sede elegida en «Encuéntranos» (null = vista general con todas las sedes)
  const [sedeActiva, setSedeActiva] = useState<number | null>(null);
  const abierta = sedeActiva ?? SEDES[0].espacioId;

  function cargar() {
    setError(false);
    getEspacios().then(setEspacios).catch(() => setError(true));
  }
  useEffect(cargar, []);

  return (
    <>
      <section className="hero">
        <div className="hero__inner">
          <div className="hero__copy">
            <span className="kicker"><Icon.ball width={15} height={15} /> Canchas sintéticas · Reserva en línea</span>
            <h1 className="hero__titulo">Juega<br />a tu <em>hora</em></h1>
            <p className="hero__sub">
              Reserva tu cancha en minutos y paga en línea. Mientras antes reserves, menos pagas.
            </p>
            <div className="hero__ctas">
              <a href="#canchas" className="btn-lima">Ver canchas <Icon.arrowRight width={18} height={18} /></a>
              <a href="#como-funciona" className="btn-borde">Cómo funciona</a>
            </div>
            <ul className="hero__datos">
              <li><b>3</b><span>canchas</span></li>
              <li><b>8–22 h</b><span>todos los días</span></li>
              <li><b>−30 %</b><span>reservando antes</span></li>
            </ul>
          </div>
          <div className="hero__fotos" aria-hidden="true">
            {PANELES.map((f) => (
              <div key={f} className="hero__panel" style={{ backgroundImage: `url(${foto(f)})` }} />
            ))}
          </div>
        </div>
      </section>

      <div className="cinta" aria-hidden="true">
        <div className="cinta__track">
          {Array.from({ length: 2 }).map((_, k) => (
            <span key={k}>
              Reserva temprano <i>✦</i> Paga menos <i>✦</i> Fútbol 5 · 7 · 8 <i>✦</i> Pago seguro <i>✦</i>
              Comprobante al instante <i>✦</i>{' '}
            </span>
          ))}
        </div>
      </div>

      <section id="canchas" className="seccion">
        <header className="seccion__head">
          <h2 className="display">Elige tu <em>cancha</em></h2>
          <p>Césped sintético, iluminación nocturna y precios que bajan si reservas con tiempo.</p>
        </header>

        {error ? (
          <div className="alerta alerta--warn" role="alert">
            <Icon.alert width={18} height={18} />
            <div><b>No pudimos cargar las canchas</b><span>Revisa tu conexión e inténtalo de nuevo.</span></div>
            <button className="btn-ghost btn--sm" onClick={cargar}>Reintentar</button>
          </div>
        ) : (
          <div className="canchas">
            {(espacios ?? [null, null, null]).map((e, i) =>
              e ? (
                <button key={e.id} className="cancha-card" onClick={() => onElegir(e.id)}
                  aria-label={`Ver horarios de ${e.nombre}, ${e.tipo}, desde S/ ${soles(precioDesde(e.tarifaBase))}`}>
                  <div className="cancha-card__foto" style={{ backgroundImage: `url(${fotoCancha(e.id)})` }}>
                    <span className="cancha-card__tipo">{e.tipo}</span>
                  </div>
                  <div className="cancha-card__body">
                    <h3>{e.nombre}</h3>
                    <p className="cancha-card__meta">
                      <Icon.users width={16} height={16} /> Hasta {e.aforo} jugadores
                      {sedeDe(e.id) && <><Icon.mapPin width={16} height={16} /> {sedeDe(e.id)!.distrito}</>}
                    </p>
                    <div className="cancha-card__pie">
                      <span className="cancha-card__precio">Desde <b>S/ {soles(precioDesde(e.tarifaBase))}</b> / hora</span>
                      <span className="cancha-card__cta">Ver horarios <Icon.arrowRight width={16} height={16} /></span>
                    </div>
                  </div>
                </button>
              ) : (
                <div key={i} className="cancha-card cancha-card--skeleton" aria-hidden="true" />
              ),
            )}
          </div>
        )}
      </section>

      <section id="sedes" className="seccion seccion--sedes">
        <header className="seccion__head">
          <h2 className="display">Encuén<em>tranos</em></h2>
          <p>Tres sedes en Lima, abiertas todos los días de 8:00 a 22:00. Toca una sede para ver cómo llegar.</p>
        </header>
        <div className="sedes">
          <Mapa sedes={SEDES} activa={sedeActiva} onElegir={setSedeActiva} alto={480} />
          <div className="sedes__lista">
            {SEDES.map((s) => {
              const on = abierta === s.espacioId;
              const cancha = espacios?.find((e) => e.id === s.espacioId);
              return (
                <article key={s.espacioId} className={`sede ${on ? 'is-on' : ''}`}>
                  <button className="sede__head" onClick={() => setSedeActiva(s.espacioId)} aria-expanded={on}>
                    <span className="sede__letra">{s.letra}</span>
                    <span className="sede__titulo">
                      <b>{s.nombre}</b>
                      <small>{s.distrito}{cancha && ` · ${cancha.nombre} (${cancha.tipo})`}</small>
                    </span>
                    <Icon.chevronDown width={18} height={18} />
                  </button>
                  {on && (
                    <FichaSede sede={s} accion={
                      <button className="btn btn--primary btn--sm" onClick={() => onElegir(s.espacioId)}>
                        Ver horarios <Icon.arrowRight width={15} height={15} />
                      </button>} />
                  )}
                </article>
              );
            })}
          </div>
        </div>
        <p className="nota-ficticia">Sedes y direcciones ficticias: esta es una demo de portafolio.</p>
      </section>

      <section id="como-funciona" className="banda">
        <div className="seccion">
          <header className="seccion__head">
            <h2 className="display">Cómo <em>funciona</em></h2>
            <p>Tres pasos y estás en la cancha.</p>
          </header>
          <ol className="pasos">
            {PASOS.map((p) => (
              <li key={p.n} className="paso">
                <span className="paso__n">{p.n}</span>
                <h3>{p.t}</h3>
                <p>{p.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="seccion">
        <header className="seccion__head">
          <h2 className="display">Reserva temprano, <em>paga menos</em></h2>
          <p>El precio de cada hora cambia según cuándo reservas y cuánta gente quiere jugar ese día.</p>
        </header>
        <div className="consejos">
          {CONSEJOS.map((c) => (
            <article key={c.t} className="consejo">
              <span className="consejo__ico">{c.ico}</span>
              <h3>{c.t}</h3>
              <p>{c.d}</p>
            </article>
          ))}
        </div>
        <div className="cta-final">
          <p>¿Listo para el partido?</p>
          <a href="#canchas" className="btn-lima">Reservar ahora <Icon.arrowRight width={18} height={18} /></a>
        </div>
      </section>

      <SeccionContacto />
    </>
  );
}
