import { useEffect, useState } from 'react';
import { Icon } from './icons';
import { NEGOCIO, REDES, RedId, avisarFicticio, EVENTO_FICTICIO } from './negocio';

// specs/006 · HU14: contacto y redes. Los datos son inventados (FR-038): en vez de enlazar a servicios reales,
// cada botón muestra el aviso «Cuenta ficticia de demostración» (plan D4).
const ICONO_RED: Record<RedId, (p: React.SVGProps<SVGSVGElement>) => JSX.Element> = {
  instagram: Icon.instagram, facebook: Icon.facebook, tiktok: Icon.tiktok, youtube: Icon.youtube,
};

export function Redes({ className = '' }: { className?: string }) {
  return (
    <ul className={`redes ${className}`} aria-label="Redes sociales (ficticias)">
      {REDES.map((r) => {
        const Ico = ICONO_RED[r.id];
        return (
          <li key={r.id}>
            <button type="button" className="redes__btn" title={`${r.nombre} ${r.usuario}`}
              aria-label={`${r.nombre} ${r.usuario} (cuenta ficticia)`}
              onClick={() => avisarFicticio(`${r.nombre} ${r.usuario}`)}>
              <Ico width={19} height={19} />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

// Datos de contacto como lista (pie de página) o como tarjetas (portada)
const CONTACTOS = [
  { id: 'correo', ico: Icon.mail, etiqueta: 'Correo', valor: NEGOCIO.correo, pulsable: true },
  { id: 'whatsapp', ico: Icon.whatsapp, etiqueta: 'WhatsApp', valor: NEGOCIO.whatsapp, pulsable: true },
  { id: 'telefono', ico: Icon.phone, etiqueta: 'Teléfono', valor: NEGOCIO.telefono, pulsable: true },
  { id: 'horario', ico: Icon.clock, etiqueta: 'Atención', valor: NEGOCIO.atencion, pulsable: false },
];

// Permite cortar el correo después de la @ (y no a mitad del dominio) en columnas angostas
const conCorte = (v: string) => (v.includes('@') ? <>{v.split('@')[0]}@<wbr />{v.split('@')[1]}</> : v);

export function ListaContacto({ tarjetas = false }: { tarjetas?: boolean }) {
  return (
    <ul className={tarjetas ? 'contacto__tarjetas' : 'footer__lista'}>
      {CONTACTOS.map(({ id, ico: Ico, etiqueta, valor, pulsable }) => {
        const contenido = (
          <>
            <span className="contacto__ico"><Ico width={tarjetas ? 20 : 16} height={tarjetas ? 20 : 16} /></span>
            <span className="contacto__txt"><small>{etiqueta}</small><b>{conCorte(valor)}</b></span>
          </>
        );
        return (
          <li key={id}>
            {pulsable ? (
              <button type="button" className="contacto__dato" onClick={() => avisarFicticio(`${etiqueta} ${valor}`)}
                aria-label={`${etiqueta}: ${valor} (dato ficticio)`}>
                {contenido}
              </button>
            ) : (
              <div className="contacto__dato">{contenido}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

// Sección «¿Hablamos?» de la portada (FR-037)
export function SeccionContacto() {
  return (
    <section id="contacto" className="banda">
      <div className="seccion contacto">
        <div className="contacto__intro">
          <h2 className="display">¿Habla<em>mos?</em></h2>
          <p>¿Quieres reservar para un campeonato, celebrar un cumpleaños o tienes una duda con tu reserva?
            Escríbenos. {NEGOCIO.respuesta}.</p>
          <div className="contacto__redes">
            <span>Síguenos</span>
            <Redes />
          </div>
        </div>
        <ListaContacto tarjetas />
      </div>
      <p className="nota-ficticia seccion contacto__nota">
        Correo, teléfono, WhatsApp y redes son ficticios: esta es una demo de portafolio.
      </p>
    </section>
  );
}

// Aviso que aparece al pulsar un dato ficticio (lo monta App una sola vez)
export function AvisoFicticio() {
  const [dato, setDato] = useState<string | null>(null);
  useEffect(() => {
    const escuchar = (e: Event) => setDato((e as CustomEvent<string>).detail);
    window.addEventListener(EVENTO_FICTICIO, escuchar);
    return () => window.removeEventListener(EVENTO_FICTICIO, escuchar);
  }, []);
  useEffect(() => {
    if (!dato) return;
    const t = setTimeout(() => setDato(null), 4500);
    return () => clearTimeout(t);
  }, [dato]);

  if (!dato) return null;
  return (
    <div className="toast toast--info" role="status" aria-live="polite">
      <span className="toast__ico"><Icon.alert width={18} height={18} /></span>
      <span className="toast__txt"><b>Cuenta ficticia de demostración</b>
        <span>{dato} no existe: los datos de contacto de esta demo son inventados.</span></span>
      <button className="toast__x" onClick={() => setDato(null)} aria-label="Cerrar aviso">×</button>
    </div>
  );
}
