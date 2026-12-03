import { useEffect, useState } from 'react';
import { Icon } from './icons';
import { useTema, useUsuario, useMisReservas } from './sesion';
import { Login } from './Login';
import { Portada } from './Portada';
import { Reservar } from './Reservar';
import { MisReservas } from './MisReservas';
import { AdminPanel } from './AdminPanel';
import { AdminAnalisis } from './AdminAnalisis';
import { Modal } from './Modal';
import { Pago } from './Pago';
import { Comprobante, Recibo } from './Comprobante';
import { MiReserva, ResultadoPago, getMisReservas } from './api';
import { Legal, DOCS_LEGALES } from './Legal';
import { ListaContacto, Redes, AvisoFicticio } from './Contacto';
import { NEGOCIO, DocLegal } from './negocio';

function fechaLargaDe(f: string) {
  const [y, m, d] = f.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

// specs/004: la portada y la página de cada cancha son públicas; el inicio de sesión se pide en una ventana
// solo al reservar o al abrir «Mis reservas» (FR-023).
// specs/006: 'legal' muestra la política de privacidad, los términos y el libro de reclamaciones.
type Vista = 'inicio' | 'cancha' | 'mis-reservas' | 'panel' | 'analisis' | 'legal';
type PedidoLogin = { motivo?: string; luego?: Vista };

export function App() {
  const [tema, toggleTema] = useTema();
  const [usuario, entrar, salir, avisoSesion] = useUsuario();
  const { reservas, recargar, cancelar } = useMisReservas(!!usuario);
  const [vista, setVista] = useState<Vista>(() => (usuario?.rol === 'admin' ? 'panel' : 'inicio'));
  const [canchaId, setCanchaId] = useState<number | null>(null);
  const [login, setLogin] = useState<PedidoLogin | null>(null);
  const [docLegal, setDocLegal] = useState<DocLegal>('privacidad');
  const [menu, setMenu] = useState(false);
  // Retomar el pago de una reserva pendiente desde «Mis reservas»
  const [pagando, setPagando] = useState<MiReserva | null>(null);
  const [recibo, setRecibo] = useState<Recibo | null>(null);

  const esAdmin = usuario?.rol === 'admin';

  function irA(v: Vista) {
    if (v === 'mis-reservas' && !usuario) {
      setLogin({ motivo: 'Inicia sesión para ver tus reservas.', luego: 'mis-reservas' });
      return;
    }
    setVista(v);
    setMenu(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }

  function abrirLegal(d: DocLegal) {
    setDocLegal(d);
    irA('legal');
  }

  async function retomarPago(id: number) {
    const fresca = (await getMisReservas().catch(() => [] as MiReserva[])).find((r) => r.id === id);
    if (fresca && fresca.estado === 'pendiente') setPagando(fresca);
    else recargar();
  }
  // Al abrir «Mis reservas» se vuelven a leer los estados (pendiente, confirmada, cancelada)
  useEffect(() => { if (vista === 'mis-reservas') recargar(); }, [vista]);
  // Si la sesión expiró (la API respondió 401) se vuelve a pedir el inicio de sesión
  useEffect(() => { if (avisoSesion) setLogin({}); }, [avisoSesion]);

  // Vista efectiva según el rol (evita estados cruzados)
  const actual: Vista = vista === 'legal' ? 'legal' : esAdmin
    ? (vista === 'analisis' ? 'analisis' : 'panel')
    : vista === 'panel' || vista === 'analisis' || (vista === 'mis-reservas' && !usuario) || (vista === 'cancha' && canchaId == null)
      ? 'inicio' : vista;

  const activas = reservas.filter((r) => r.estado !== 'cancelada').length; // pendientes + confirmadas
  const items: { id: Vista; txt: string; ico: JSX.Element; badge?: number }[] = esAdmin
    ? [
        { id: 'panel', txt: 'Panel', ico: <Icon.grid width={16} height={16} /> },
        { id: 'analisis', txt: 'Análisis de tarifas', ico: <Icon.trend width={16} height={16} /> },
      ]
    : [
        { id: 'inicio', txt: 'Canchas', ico: <Icon.ball width={16} height={16} /> },
        { id: 'mis-reservas', txt: 'Mis reservas', ico: <Icon.list width={16} height={16} />, badge: usuario ? activas : 0 },
      ];
  const enCancha = actual === 'cancha';

  return (
    <div className={`app ${esAdmin ? 'app--admin' : ''}`}>
      <header className="topbar">
        <div className="topbar__inner">
          <button className="marca" onClick={() => irA(esAdmin ? 'panel' : 'inicio')} aria-label="EspaciosCloud, ir al inicio">
            <span className="marca__ico" aria-hidden="true"><Icon.bolt width={18} height={18} /></span>
            <span className="marca__txt">Espacios<b>Cloud</b></span>
            {esAdmin && <span className="marca__tag">Admin</span>}
          </button>

          <nav className="nav" aria-label="Secciones">
            {items.map((it) => (
              <button key={it.id} className={`nav__item ${actual === it.id || (enCancha && it.id === 'inicio') ? 'is-active' : ''}`}
                onClick={() => irA(it.id)}>
                {it.ico} {it.txt}
                {!!it.badge && <span className="nav__badge">{it.badge}</span>}
              </button>
            ))}
          </nav>

          <div className="topbar__right">
            <button className="icon-btn" onClick={toggleTema}
              aria-label={tema === 'dark' ? 'Activar modo claro' : 'Activar modo oscuro'}>
              {tema === 'dark' ? <Icon.sun width={18} height={18} /> : <Icon.moon width={18} height={18} />}
            </button>

            {usuario ? (
              <div className="usuario">
                <button className="usuario__btn" onClick={() => setMenu((m) => !m)} aria-expanded={menu}>
                  <span className={`avatar ${esAdmin ? 'avatar--admin' : ''}`}>
                    {esAdmin ? <Icon.shield width={16} height={16} /> : <Icon.user width={16} height={16} />}
                  </span>
                  <span className="usuario__nombre">{usuario.nombre}</span>
                </button>
                {menu && (
                  <div className="menu" onMouseLeave={() => setMenu(false)}>
                    <div className="menu__head">
                      <b>{usuario.nombre}</b>
                      <span>{usuario.email}</span>
                      <span className={`rol-tag ${esAdmin ? 'rol-tag--admin' : ''}`}>
                        {esAdmin ? 'Administrador' : 'Cliente'}
                      </span>
                    </div>
                    <button className="menu__item" onClick={() => { salir(); setMenu(false); irA('inicio'); }}>
                      <Icon.logout width={16} height={16} /> Cerrar sesión
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button className="btn-entrar" onClick={() => setLogin({})}>
                <Icon.user width={16} height={16} /> Ingresar
              </button>
            )}
          </div>
        </div>

        {/* Navegación móvil */}
        <nav className="nav-mobile" aria-label="Secciones">
          {items.map((it) => (
            <button key={it.id} className={actual === it.id || (enCancha && it.id === 'inicio') ? 'is-active' : ''}
              onClick={() => irA(it.id)}>
              {it.ico} {it.txt}
              {!!it.badge && <span className="nav__badge">{it.badge}</span>}
            </button>
          ))}
        </nav>
      </header>

      {actual === 'inicio' ? (
        <main><Portada onElegir={(id) => { setCanchaId(id); irA('cancha'); }} /></main>
      ) : (
        <main className="container">
          {actual === 'panel' && <AdminPanel />}
          {actual === 'analisis' && <AdminAnalisis />}
          {actual === 'legal' && (
            <Legal doc={docLegal} onCambiar={(d) => { setDocLegal(d); window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }); }} />
          )}
          {actual === 'mis-reservas' && usuario && (
            <MisReservas reservas={reservas} onCancelar={cancelar} onPagar={retomarPago} onReservar={() => irA('inicio')} />
          )}
          {actual === 'cancha' && canchaId != null && (
            <Reservar key={canchaId} espacioId={canchaId} usuario={usuario}
              pedirLogin={() => setLogin({ motivo: 'Inicia sesión para confirmar tu reserva.' })}
              onCambiarCancha={(id) => { setCanchaId(id); window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }); }}
              onVolver={() => irA('inicio')} onReservaCreada={recargar} />
          )}
        </main>
      )}

      {/* specs/006 · FR-037: pie con marca, contacto, enlaces legales y redes */}
      <footer className="footer">
        <div className="footer__inner">
          <div className="footer__col footer__col--marca">
            <span className="marca__txt">Espacios<b>Cloud</b></span>
            <p>Canchas sintéticas en Surco, Miraflores y San Borja. Reserva en línea y paga menos reservando antes.</p>
            <Redes className="redes--pie" />
          </div>
          <div className="footer__col">
            <h2>Contacto</h2>
            <ListaContacto />
          </div>
          <div className="footer__col">
            <h2>Legal</h2>
            <ul className="footer__lista">
              {DOCS_LEGALES.map((d) => (
                <li key={d.id}>
                  <button type="button" className="footer__link" onClick={() => abrirLegal(d.id)}>
                    {d.id === 'reclamaciones' && <Icon.book width={15} height={15} />} {d.titulo}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="footer__col">
            <h2>Proyecto</h2>
            <ul className="footer__lista">
              <li><a href="https://github.com/Piooolin/EspaciosCloud" target="_blank" rel="noreferrer">Código en GitHub</a></li>
              <li><span>Fotos: Unsplash</span></li>
              <li><span>Mapa: OpenStreetMap</span></li>
            </ul>
          </div>
        </div>
        <div className="footer__base">
          <p>© 2026 {NEGOCIO.razonSocial} · RUC {NEGOCIO.ruc} · Empresa y datos ficticios.</p>
          <p>Demo de portafolio · Proyecto académico de Análisis y Diseño de Sistemas II (USIL). Los pagos son simulados.</p>
        </div>
      </footer>

      <AvisoFicticio />

      {login && (
        <Modal titulo="Ingresa para continuar" onClose={() => setLogin(null)} ancho={440}>
          <Login motivo={login.motivo} aviso={avisoSesion}
            onLegal={(d) => { setLogin(null); abrirLegal(d); }}
            onEntrar={(u, token) => {
              entrar(u, token);
              const luego = login.luego;
              setLogin(null);
              if (u.rol === 'admin') irA('panel');
              else if (luego) { setVista(luego); window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }); }
            }} />
        </Modal>
      )}

      {pagando && usuario && (
        <Modal titulo="Pagar reserva" onClose={() => { setPagando(null); recargar(); }} ancho={480}>
          <Pago
            reserva={{ id: pagando.id, codigo: pagando.codigo, estado: 'pendiente', precio: pagando.precio,
              desglose: undefined as any, fechaLimitePago: '', segundosRestantes: pagando.segundosRestantes }}
            espacio={pagando.espacio} fechaLarga={fechaLargaDe(pagando.fecha)} hora={pagando.hora}
            onPagado={(res: ResultadoPago) => {
              setRecibo({
                id: pagando.id, numero: res.comprobante.numero, codigo: pagando.codigo, espacio: pagando.espacio,
                tipo: pagando.tipo, fecha: pagando.fecha, hora: pagando.hora, precio: pagando.precio,
                cliente: usuario.nombre, emitido: new Date().toLocaleString('es-PE'),
                pago: `${res.detalle} · Op. ${res.nroOperacion}`,
              });
              setPagando(null);
              recargar();
            }}
            onCancelar={async () => { await cancelar(pagando.id).catch(() => undefined); setPagando(null); }}
            onBuscarOtra={() => { setPagando(null); recargar(); irA('inicio'); }} />
        </Modal>
      )}
      {recibo && (
        <Modal titulo="¡Reserva confirmada!" onClose={() => setRecibo(null)} ancho={420}>
          <Comprobante recibo={recibo} onClose={() => setRecibo(null)} />
        </Modal>
      )}
    </div>
  );
}
