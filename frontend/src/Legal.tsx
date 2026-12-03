import { ReactNode } from 'react';
import { Icon } from './icons';
import { NEGOCIO, DocLegal } from './negocio';

// specs/006 · HU13: página «Legal» con tres documentos (FR-033 a FR-036). Empresa y datos ficticios (FR-038).
const ACTUALIZADO = '1 de diciembre de 2026';
const N = NEGOCIO;

type Seccion = { id: string; t: string; c: ReactNode };
type Documento = { titulo: string; corto: string; ico: JSX.Element; intro: ReactNode; secciones: Seccion[] };

const DOCS: Record<DocLegal, Documento> = {
  privacidad: {
    titulo: 'Política de privacidad',
    corto: 'Privacidad',
    ico: <Icon.lock width={17} height={17} />,
    intro: (
      <>Te contamos qué datos pedimos, para qué los usamos y cómo puedes controlarlos. Esta política sigue la Ley
        N.° 29733, Ley de Protección de Datos Personales, y su reglamento.</>
    ),
    secciones: [
      {
        id: 'responsable', t: 'Quién es el responsable',
        c: (
          <p>El responsable de tus datos es <b>{N.razonSocial}</b> (RUC {N.ruc}), con domicilio en {N.domicilio}.
            Para cualquier tema de privacidad escríbenos a <b>{N.correoPrivacidad}</b>.</p>
        ),
      },
      {
        id: 'datos', t: 'Qué datos pedimos',
        c: (
          <ul>
            <li><b>Tu cuenta:</b> nombre, correo y contraseña. La contraseña se guarda cifrada (hash): ni nosotros
              podemos leerla.</li>
            <li><b>Tus reservas:</b> cancha, fecha, hora, precio, estado y comprobante.</li>
            <li><b>Tu pago:</b> los datos de tu tarjeta los recibe directamente la pasarela de pago. A nosotros solo
              nos llega un código de operación; nunca guardamos el número de tu tarjeta.</li>
          </ul>
        ),
      },
      {
        id: 'finalidad', t: 'Para qué los usamos',
        c: (
          <>
            <ul>
              <li>Crear y mantener tu cuenta.</li>
              <li>Registrar tus reservas, cobrarlas y emitir tu comprobante.</li>
              <li>Avisarte sobre cambios en tu reserva.</li>
              <li>Calcular la ocupación de cada cancha para ajustar los precios. Para esto usamos totales por día y
                hora, no perfiles de personas.</li>
            </ul>
            <p>No vendemos tus datos ni los usamos para publicidad de terceros. Los tratamos con tu consentimiento,
              que das al crear tu cuenta, y porque los necesitamos para cumplir tu reserva.</p>
          </>
        ),
      },
      {
        id: 'terceros', t: 'Con quién los compartimos',
        c: (
          <p>Solo con proveedores que nos ayudan a dar el servicio: el servicio de nube donde se alojan la aplicación
            y la base de datos, y la pasarela de pago. Algunos de esos servidores pueden estar fuera del Perú; en ese
            caso exigimos el mismo nivel de protección que fija la ley peruana.</p>
        ),
      },
      {
        id: 'plazo', t: 'Cuánto tiempo los guardamos',
        c: (
          <p>Mientras tu cuenta esté activa. Si pides eliminarla, borramos tus datos en un máximo de 30 días, salvo
            los comprobantes, que se conservan el tiempo que exige la normativa tributaria.</p>
        ),
      },
      {
        id: 'navegador', t: 'Lo que se guarda en tu navegador',
        c: (
          <>
            <p>No usamos cookies de publicidad ni de analítica. Guardamos en el almacenamiento local de tu navegador
              solo lo necesario:</p>
            <ul>
              <li><b>Tu sesión</b>, para que no tengas que ingresar en cada visita. Se borra al cerrar sesión.</li>
              <li><b>El tema</b> que elegiste (claro u oscuro).</li>
            </ul>
            <p>Al visitar la página, tu navegador también descarga las fuentes de Google Fonts y el mapa de
              OpenStreetMap; esos servicios reciben tu dirección IP como cualquier sitio web.</p>
          </>
        ),
      },
      {
        id: 'derechos', t: 'Tus derechos',
        c: (
          <>
            <p>Puedes pedir en cualquier momento <b>acceder</b> a tus datos, <b>corregirlos</b>, <b>eliminarlos</b>
              u <b>oponerte</b> a algún uso (derechos ARCO). Escribe a <b>{N.correoPrivacidad}</b> con el asunto
              «Derechos ARCO», el correo de tu cuenta y lo que necesitas. Te responderemos dentro de los plazos que
              fija la ley.</p>
            <p>Si no estás conforme con la respuesta, puedes acudir a la Autoridad Nacional de Protección de Datos
              Personales del Ministerio de Justicia y Derechos Humanos.</p>
          </>
        ),
      },
      {
        id: 'seguridad', t: 'Cómo protegemos tus datos',
        c: (
          <p>Toda la comunicación viaja cifrada (HTTPS), las contraseñas se guardan con hash, las sesiones vencen solas
            y solo el personal autorizado puede ver las reservas.</p>
        ),
      },
      {
        id: 'cambios', t: 'Cambios a esta política',
        c: <p>Si la cambiamos, publicaremos aquí la nueva versión con su fecha de actualización.</p>,
      },
    ],
  },

  terminos: {
    titulo: 'Términos y condiciones',
    corto: 'Términos',
    ico: <Icon.fileText width={17} height={17} />,
    intro: (
      <>Estas son las reglas para reservar y usar nuestras canchas. Al crear tu cuenta o hacer una reserva, las
        aceptas.</>
    ),
    secciones: [
      {
        id: 'servicio', t: 'El servicio',
        c: (
          <p>{N.marca} es una plataforma para reservar en línea canchas sintéticas en nuestras tres sedes de Lima.
            Atendemos {N.atencion.toLowerCase()}.</p>
        ),
      },
      {
        id: 'cuenta', t: 'Tu cuenta',
        c: (
          <ul>
            <li>Debes ser mayor de edad o reservar con autorización de tus padres o apoderados.</li>
            <li>Los datos que registras deben ser verdaderos.</li>
            <li>Cuida tu contraseña: lo que se haga con tu cuenta es tu responsabilidad.</li>
          </ul>
        ),
      },
      {
        id: 'reserva', t: 'Cómo funciona la reserva',
        c: (
          <ol>
            <li>Eliges la cancha, el día y la hora.</li>
            <li>Al confirmar, separamos esa hora a tu nombre durante <b>10 minutos</b> (reserva pendiente).</li>
            <li>Si pagas dentro de ese plazo, la reserva queda <b>confirmada</b> y recibes tu comprobante.</li>
            <li>Si no pagas a tiempo, la reserva vence y la hora vuelve a quedar libre.</li>
          </ol>
        ),
      },
      {
        id: 'precios', t: 'Precios',
        c: (
          <>
            <p>El precio de cada hora cambia según tres cosas: con cuánta anticipación reservas, cuánta gente ya
              reservó ese día y si es una hora de mucha o poca demanda.</p>
            <ul>
              <li>El precio nunca baja de <b>0.70</b> ni sube de <b>1.80</b> veces la tarifa base de la cancha.</li>
              <li>El precio que aceptas es el que pagas. Si cambia entre que lo ves y lo confirmas, te mostramos el
                nuevo cálculo y vuelves a confirmar.</li>
              <li>Los precios están en soles e incluyen IGV.</li>
            </ul>
          </>
        ),
      },
      {
        id: 'pagos', t: 'Pagos',
        c: (
          <p>Puedes pagar con tarjeta de crédito o débito, o con Yape, a través de una pasarela de pago segura. En
            esta demo los pagos son simulados: no se cobra dinero real.</p>
        ),
      },
      {
        id: 'cancelaciones', t: 'Cancelaciones y cambios',
        c: (
          <ul>
            <li><b>Reserva pendiente:</b> puedes cancelarla sin costo desde «Mis reservas».</li>
            <li><b>Reserva confirmada, con 24 horas o más de anticipación:</b> te devolvemos el 100 % al mismo medio
              de pago.</li>
            <li><b>Con menos de 24 horas:</b> no hay devolución, pero puedes cambiarla una vez a otra hora del mismo
              precio, si hay disponibilidad.</li>
            <li>Si cerramos una cancha por mantenimiento o causa nuestra, eliges entre otra hora o la devolución
              total.</li>
          </ul>
        ),
      },
      {
        id: 'uso', t: 'Puntualidad y uso de la cancha',
        c: (
          <ul>
            <li>Llega 10 minutos antes. La hora termina a la hora indicada aunque hayas empezado tarde.</li>
            <li>Respeta el aforo de cada cancha.</li>
            <li>Usa zapatillas o chimpunes para césped sintético (sin tapones de aluminio).</li>
            <li>No se permite fumar ni ingresar bebidas alcohólicas.</li>
            <li>Los daños a las instalaciones los asume quien los causa.</li>
          </ul>
        ),
      },
      {
        id: 'responsabilidad', t: 'Responsabilidad',
        c: (
          <p>El fútbol es una actividad física con riesgo de lesiones; cada jugador participa bajo su propia
            responsabilidad. Todas las sedes tienen botiquín. No respondemos por objetos que se dejen sin vigilancia.</p>
        ),
      },
      {
        id: 'ley', t: 'Ley aplicable',
        c: (
          <p>Estos términos se rigen por las leyes del Perú. Si tienes un problema, escríbenos primero a
            <b> {N.correo}</b> o usa nuestro Libro de Reclamaciones.</p>
        ),
      },
    ],
  },

  reclamaciones: {
    titulo: 'Libro de reclamaciones',
    corto: 'Reclamaciones',
    ico: <Icon.book width={17} height={17} />,
    intro: (
      <>Conforme al Código de Protección y Defensa del Consumidor (Ley N.° 29571), contamos con un Libro de
        Reclamaciones a tu disposición.</>
    ),
    secciones: [
      {
        id: 'proveedor', t: 'Datos del proveedor',
        c: (
          <dl className="legal__datos">
            <dt>Razón social</dt><dd>{N.razonSocial}</dd>
            <dt>RUC</dt><dd>{N.ruc}</dd>
            <dt>Domicilio</dt><dd>{N.domicilio}</dd>
            <dt>Correo</dt><dd>{N.correoReclamos}</dd>
          </dl>
        ),
      },
      {
        id: 'tipos', t: 'Reclamo o queja',
        c: (
          <ul>
            <li><b>Reclamo:</b> no estás conforme con el servicio que pagaste (por ejemplo, la cancha no estaba
              disponible o se te cobró un monto distinto).</li>
            <li><b>Queja:</b> no estás conforme con la atención, aunque no tenga que ver con el servicio pagado (por
              ejemplo, el trato del personal).</li>
          </ul>
        ),
      },
      {
        id: 'como', t: 'Cómo presentarlo',
        c: (
          <>
            <p>En esta demo el formulario virtual no está disponible. Puedes presentarlo en el libro físico de
              cualquier sede o escribiendo a <b>{N.correoReclamos}</b> con estos datos:</p>
            <ol>
              <li>Tu nombre completo y número de documento.</li>
              <li>Tu domicilio, correo y teléfono.</li>
              <li>El código de tu reserva (por ejemplo, EC-261202-XXXX).</li>
              <li>Qué pasó y qué solicitas.</li>
            </ol>
          </>
        ),
      },
      {
        id: 'plazo', t: 'Plazo de respuesta',
        c: (
          <p>Te responderemos en un plazo máximo de <b>15 días hábiles</b>. Presentar un reclamo no te impide acudir
            a otras vías de solución ni denunciar ante el INDECOPI.</p>
        ),
      },
    ],
  },
};

export const DOCS_LEGALES = (Object.keys(DOCS) as DocLegal[]).map((id) => ({ id, titulo: DOCS[id].titulo }));

export function Legal({ doc, onCambiar }: { doc: DocLegal; onCambiar: (d: DocLegal) => void }) {
  const d = DOCS[doc];
  const ir = (id: string) => document.getElementById(`${doc}-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <div className="legal">
      <header className="legal__head">
        <span className="kicker kicker--suave"><Icon.shield width={15} height={15} /> Información legal</span>
        <h1 className="display">Tus datos, <em>tus reglas</em></h1>
      </header>

      <div className="legal__tabs" role="tablist" aria-label="Documentos legales">
        {(Object.keys(DOCS) as DocLegal[]).map((id) => (
          <button key={id} role="tab" aria-selected={id === doc} className={id === doc ? 'is-on' : ''}
            onClick={() => onCambiar(id)}>
            {DOCS[id].ico} {DOCS[id].corto}
          </button>
        ))}
      </div>

      <p className="legal__aviso" role="note">
        <Icon.alert width={16} height={16} />
        Documento de ejemplo: {N.marca} es una demo de portafolio y la empresa, el RUC y los datos de contacto son
        ficticios.
      </p>

      <div className="legal__grid">
        <nav className="legal__indice" aria-label="En este documento">
          <b>En este documento</b>
          <ol>
            {d.secciones.map((s) => (
              <li key={s.id}><button onClick={() => ir(s.id)}>{s.t}</button></li>
            ))}
          </ol>
        </nav>

        <article className="legal__doc" role="tabpanel" aria-label={d.titulo}>
          <h2>{d.titulo}</h2>
          <p className="legal__fecha">Última actualización: {ACTUALIZADO}</p>
          <p className="legal__intro">{d.intro}</p>
          {d.secciones.map((s, i) => (
            <section key={s.id} id={`${doc}-${s.id}`} className="legal__sec">
              <h3><span>{String(i + 1).padStart(2, '0')}</span>{s.t}</h3>
              {s.c}
            </section>
          ))}
        </article>
      </div>
    </div>
  );
}
