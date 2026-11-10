import { useState } from 'react';
import { Icon } from './icons';
import { Tema, Usuario } from './sesion';
import { login as apiLogin, registro as apiRegistro } from './api';

type Modo = 'login' | 'registro';

export function Login({
  onEntrar,
  tema,
  onTema,
  aviso,
}: {
  onEntrar: (u: Usuario, token: string) => void;
  tema: Tema;
  onTema: () => void;
  aviso?: string;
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
      <button className="login__tema" onClick={onTema} aria-label="Cambiar tema">
        {tema === 'dark' ? <Icon.sun width={18} height={18} /> : <Icon.moon width={18} height={18} />}
      </button>

      <div className="login__brand">
        <span className="brand__mark brand__mark--lg" aria-hidden="true">
          <Icon.bolt width={26} height={26} />
        </span>
        <h1>EspaciosCloud</h1>
        <p>Plataforma de reserva de espacios con precios dinámicos</p>
      </div>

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

        <div className="login__demo">
          <span>Cuentas de ejemplo (ya creadas):</span>
          <div>
            <button type="button" disabled={cargando} onClick={() => demo('diego@cliente.pe', 'cliente1234')}>
              Cliente demo
            </button>
            <button type="button" disabled={cargando} onClick={() => demo('admin@yield.pe', 'admin1234')}>
              Admin demo
            </button>
          </div>
        </div>
      </form>

      <p className="login__pie">Proyecto académico · Análisis y Diseño de Sistemas II · USIL 2026-02</p>
    </div>
  );
}
