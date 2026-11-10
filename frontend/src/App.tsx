import { useEffect, useState } from 'react';
import { Icon } from './icons';
import { useTema, useUsuario, useMisReservas } from './sesion';
import { Login } from './Login';
import { Reservar } from './Reservar';
import { MisReservas } from './MisReservas';
import { AdminPanel } from './AdminPanel';
import { AdminAnalisis } from './AdminAnalisis';
import { Modal } from './Modal';
import { Pago } from './Pago';
import { Comprobante, Recibo } from './Comprobante';
import { MiReserva, ResultadoPago, getMisReservas } from './api';

function fechaLargaDe(f: string) {
  const [y, m, d] = f.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

type Vista = 'reservar' | 'mis-reservas' | 'panel' | 'analisis';

export function App() {
  const [tema, toggleTema] = useTema();
  const [usuario, entrar, salir, avisoSesion] = useUsuario();
  const { reservas, recargar, cancelar } = useMisReservas(!!usuario);
  const [vista, setVista] = useState<Vista>('reservar');
  const [menu, setMenu] = useState(false);
  // Retomar el pago de una reserva pendiente desde «Mis reservas»
  const [pagando, setPagando] = useState<MiReserva | null>(null);
  const [recibo, setRecibo] = useState<Recibo | null>(null);

  async function retomarPago(id: number) {
    const fresca = (await getMisReservas().catch(() => [] as MiReserva[])).find((r) => r.id === id);
    if (fresca && fresca.estado === 'pendiente') setPagando(fresca);
    else recargar();
  }
  // Al abrir «Mis reservas» se vuelven a leer los estados (pendiente, confirmada, cancelada)
  useEffect(() => { if (vista === 'mis-reservas') recargar(); }, [vista]);

  if (!usuario) {
    return <Login onEntrar={(u, token) => { entrar(u, token); setVista(u.rol === 'admin' ? 'panel' : 'reservar'); }}
      tema={tema} onTema={toggleTema} aviso={avisoSesion} />;
  }

  const esAdmin = usuario.rol === 'admin';
  const activas = reservas.filter((r) => r.estado !== 'cancelada').length; // pendientes + confirmadas

  // Vista efectiva según el rol (evita estados cruzados)
  const vistaAdmin = vista === 'analisis' ? 'analisis' : 'panel';
  const vistaCliente = vista === 'mis-reservas' ? 'mis-reservas' : 'reservar';

  const navCliente = [
    { id: 'reservar', txt: 'Reservar', ico: <Icon.calendarCheck width={16} height={16} /> },
    { id: 'mis-reservas', txt: 'Mis reservas', ico: <Icon.list width={16} height={16} />, badge: activas },
  ] as const;
  const navAdmin = [
    { id: 'panel', txt: 'Panel', ico: <Icon.grid width={16} height={16} /> },
    { id: 'analisis', txt: 'Análisis de tarifas', ico: <Icon.trend width={16} height={16} /> },
  ] as const;
  const items = esAdmin ? navAdmin : navCliente;
  const actual = esAdmin ? vistaAdmin : vistaCliente;

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar__inner">
          <div className="brand">
            <span className="brand__mark" aria-hidden="true"><Icon.bolt width={22} height={22} /></span>
            <div className="brand__txt">
              <h1>{esAdmin ? 'EspaciosCloud · Admin' : 'EspaciosCloud'}</h1>
              <p>{esAdmin ? 'Consola de administración' : 'Reserva tu cancha en minutos'}</p>
            </div>
          </div>

          <nav className="nav" aria-label="Secciones">
            {items.map((it) => (
              <button key={it.id} className={`nav__item ${actual === it.id ? 'is-active' : ''}`}
                onClick={() => setVista(it.id as Vista)}>
                {it.ico} {it.txt}
                {'badge' in it && it.badge! > 0 && <span className="nav__badge">{it.badge}</span>}
              </button>
            ))}
          </nav>

          <div className="topbar__right">
            <button className="icon-btn" onClick={toggleTema}
              aria-label={tema === 'dark' ? 'Activar modo claro' : 'Activar modo oscuro'}>
              {tema === 'dark' ? <Icon.sun width={18} height={18} /> : <Icon.moon width={18} height={18} />}
            </button>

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
                  <button className="menu__item" onClick={() => { salir(); setMenu(false); }}>
                    <Icon.logout width={16} height={16} /> Cerrar sesión
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Navegación móvil */}
        <nav className="nav-mobile" aria-label="Secciones">
          {items.map((it) => (
            <button key={it.id} className={actual === it.id ? 'is-active' : ''}
              onClick={() => setVista(it.id as Vista)}>
              {it.ico} {it.txt}
              {'badge' in it && it.badge! > 0 && <span className="nav__badge">{it.badge}</span>}
            </button>
          ))}
        </nav>
      </header>

      <main className="container">
        {esAdmin
          ? (vistaAdmin === 'analisis' ? <AdminAnalisis /> : <AdminPanel />)
          : (vistaCliente === 'mis-reservas'
              ? <MisReservas reservas={reservas} onCancelar={cancelar} onPagar={retomarPago} />
              : <Reservar usuario={usuario} onReservaCreada={recargar} />)}
      </main>

      {pagando && (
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
            onBuscarOtra={() => { setPagando(null); recargar(); setVista('reservar'); }} />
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
