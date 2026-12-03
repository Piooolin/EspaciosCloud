import { useState } from 'react';
import { Icon } from './icons';
import { Usuario } from './sesion';
import { login as apiLogin, registro as apiRegistro } from './api';
import { DocLegal } from './negocio';

type Modo = 'login' | 'registro';

// specs/004 · FR-023: el inicio de sesión se muestra en una ventana solo cuando hace falta (al reservar o al abrir
// «Mis reservas»). Se usa dentro de <Modal>.
export function Login({
  onEntrar,
  aviso,
  motivo,
  onLegal,
}: {
  onEntrar: (u: Usuario, token: string) => void;
  aviso?: string;
  motivo?: string;
  onLegal?: (d: DocLegal) => void;
}) {
  const [modo, setModo] = useState<Modo>('login');
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const esRegistro = modo === 'registro';

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!email.trim() || !pass.trim() || (esRegistro && !nombre.trim())) {
      setError(esRegistro ? 'Completa nombre, correo y contraseña.' : 'Ingresa tu correo y contraseña.');
      return;
    }
    setCargando(true);
    try {
      const resp = esRegistro
        ? await apiRegistro(nombre.trim(), email.trim(), pass)
        : await apiLogin(email.trim(), pass);
      onEntrar(resp.usuario, resp.token);
    } catch (err: any) {
      setError(err.message || 'Ocurrió un error. Intenta de nuevo.');
    } finally {
      setCargando(false);
    }
  }

  // Entra con una de las cuentas de ejemplo ya creadas en la base de datos.
  async function demo(correo: string, clave: string) {
    setError('');
    setCargando(true);
    try {
      const resp = await apiLogin(correo, clave);
      onEntrar(resp.usuario, resp.token);
    } catch (err: any) {
      setError(err.message || 'No se pudo entrar con la cuenta demo.');
    } finally {
      setCargando(false);
    }
  }

  function cambiarModo(m: Modo) {
    setModo(m);
    setError('');
  }

  return (
    <div className="login">
      {motivo && <p className="login__motivo">{motivo}</p>}

      <div className="login__demo">
        <span>¿Solo quieres probar? Entra con una cuenta de ejemplo:</span>
        <div>
          <button type="button" className="btn btn--primary" disabled={cargando}
            onClick={() => demo('diego@cliente.pe', 'cliente1234')}>
            <Icon.user width={16} height={16} /> Cliente demo
          </button>
          <button type="button" className="btn-ghost" disabled={cargando}
            onClick={() => demo('admin@yield.pe', 'admin1234')}>
            <Icon.shield width={16} height={16} /> Admin demo
          </button>
        </div>
      </div>

      <div className="login__o"><span>o con tu cuenta</span></div>

      <form className="login__card" onSubmit={submit}>
        <div className="segmented" role="tablist" aria-label="Iniciar sesión o registrarse">
          <button
            type="button"
            role="tab"
            aria-selected={!esRegistro}
            className={!esRegistro ? 'is-active' : ''}
            onClick={() => cambiarModo('login')}
          >
            <Icon.user width={16} height={16} /> Iniciar sesión
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={esRegistro}
            className={esRegistro ? 'is-active' : ''}
            onClick={() => cambiarModo('registro')}
          >
            <Icon.shield width={16} height={16} /> Crear cuenta
          </button>
        </div>

        {esRegistro && (
          <label className="login__field">
            <span>Nombre completo</span>
            <div className="control">
              <Icon.user className="control__icon" width={18} height={18} aria-hidden="true" />
              <input
                type="text"
                placeholder="Tu nombre"
                autoComplete="name"
                value={nombre}
                onChange={(ev) => { setNombre(ev.target.value); setError(''); }}
              />
            </div>
          </label>
        )}

        <label className="login__field">
          <span>Correo electrónico</span>
          <div className="control">
            <Icon.mail className="control__icon" width={18} height={18} aria-hidden="true" />
            <input
              type="email"
              placeholder="tucorreo@ejemplo.pe"
              autoComplete="email"
              value={email}
              onChange={(ev) => { setEmail(ev.target.value); setError(''); }}
            />
          </div>
        </label>

        <label className="login__field">
          <span>Contraseña</span>
          <div className="control">
            <Icon.lock className="control__icon" width={18} height={18} aria-hidden="true" />
            <input
              type="password"
              placeholder={esRegistro ? 'Mínimo 6 caracteres' : '••••••••'}
              autoComplete={esRegistro ? 'new-password' : 'current-password'}
              value={pass}
              onChange={(ev) => { setPass(ev.target.value); setError(''); }}
            />
          </div>
        </label>

        {(error || aviso) && (
          <p className="login__error" role="alert">
            <Icon.alert width={15} height={15} /> {error || aviso}
          </p>
        )}

        {/* specs/006 · FR-034: al crear la cuenta se aceptan los términos y la política de privacidad */}
        {esRegistro && onLegal && (
          <p className="login__legal">
            Al crear tu cuenta aceptas los{' '}
            <button type="button" onClick={() => onLegal('terminos')}>Términos y condiciones</button> y la{' '}
            <button type="button" onClick={() => onLegal('privacidad')}>Política de privacidad</button>.
          </p>
        )}

        <button type="submit" className="btn btn--primary btn--block" disabled={cargando}>
          {cargando
            ? 'Procesando…'
            : esRegistro ? 'Crear mi cuenta' : 'Ingresar'}
          {!cargando && <Icon.arrowRight width={17} height={17} />}
        </button>

        <p className="login__alt">
          {esRegistro ? (
            <>¿Ya tienes cuenta?{' '}
              <button type="button" onClick={() => cambiarModo('login')}>Inicia sesión</button>
            </>
          ) : (
            <>¿No tienes cuenta?{' '}
              <button type="button" onClick={() => cambiarModo('registro')}>Regístrate</button>
            </>
          )}
        </p>

      </form>
    </div>
  );
}
