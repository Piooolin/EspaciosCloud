import { useCallback, useEffect, useState } from 'react';
import { getMisReservas, cancelarReserva as apiCancelarReserva, MiReserva, SESION_EXPIRADA } from './api';

/* ============ Tema (claro / oscuro) ============ */
export type Tema = 'light' | 'dark';

export function useTema(): [Tema, () => void] {
  const [tema, setTema] = useState<Tema>(() => {
    const guardado = localStorage.getItem('ym-tema') as Tema | null;
    if (guardado) return guardado;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', tema);
    localStorage.setItem('ym-tema', tema);
  }, [tema]);

  return [tema, () => setTema((t) => (t === 'dark' ? 'light' : 'dark'))];
}

/* ============ Sesión (cuentas reales del backend) ============ */
export type Rol = 'cliente' | 'admin';
export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  rol: Rol;
}

/** true si el JWT guardado ya venció (se lee el campo exp del token, sin llamar a la API). */
function tokenVencido(token: string | null): boolean {
  if (!token) return true;
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return typeof payload.exp === 'number' && payload.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

export function useUsuario(): [Usuario | null, (u: Usuario, token: string) => void, () => void, string] {
  const [aviso, setAviso] = useState('');
  const [usuario, setUsuario] = useState<Usuario | null>(() => {
    const raw = localStorage.getItem('ym-usuario');
    if (!raw) return null;
    // Una sesión guardada de otro día no se restaura: el token ya no sirve.
    if (tokenVencido(localStorage.getItem('ym-token'))) {
      localStorage.removeItem('ym-usuario');
      localStorage.removeItem('ym-token');
      return null;
    }
    return JSON.parse(raw) as Usuario;
  });

  // Guarda el usuario autenticado y su token JWT (devueltos por el backend).
  function entrar(u: Usuario, token: string) {
    localStorage.setItem('ym-usuario', JSON.stringify(u));
    localStorage.setItem('ym-token', token);
    setAviso('');
    setUsuario(u);
  }
  function salir() {
    localStorage.removeItem('ym-usuario');
    localStorage.removeItem('ym-token');
    setUsuario(null);
  }

  // Si la API responde 401 (token vencido o inválido), se vuelve al inicio de sesión con un aviso.
  useEffect(() => {
    const alExpirar = () => {
      salir();
      setAviso('Tu sesión expiró. Vuelve a iniciar sesión.');
    };
    window.addEventListener(SESION_EXPIRADA, alExpirar);
    return () => window.removeEventListener(SESION_EXPIRADA, alExpirar);
  }, []);

  return [usuario, entrar, salir, aviso];
}

/* ============ Reservas del usuario (leídas del backend / SQL Server) ============ */
// Cada usuario ve SOLO sus propias reservas, porque se piden al backend con su token.
export function useMisReservas(activo: boolean) {
  const [reservas, setReservas] = useState<MiReserva[]>([]);

  const recargar = useCallback(async () => {
    if (!activo) {
      setReservas([]);
      return;
    }
    try {
      setReservas(await getMisReservas());
    } catch {
      setReservas([]);
    }
  }, [activo]);

  useEffect(() => {
    recargar();
  }, [recargar]);

  async function cancelar(id: number) {
    await apiCancelarReserva(id);
    await recargar();
  }

  return { reservas, recargar, cancelar };
}
