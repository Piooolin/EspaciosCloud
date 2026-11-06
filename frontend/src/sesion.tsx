import { useCallback, useEffect, useState } from 'react';
import { getMisReservas, cancelarReserva as apiCancelarReserva, MiReserva } from './api';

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

export function useUsuario(): [Usuario | null, (u: Usuario, token: string) => void, () => void] {
  const [usuario, setUsuario] = useState<Usuario | null>(() => {
    const raw = localStorage.getItem('ym-usuario');
    return raw ? (JSON.parse(raw) as Usuario) : null;
  });

  // Guarda el usuario autenticado y su token JWT (devueltos por el backend).
  function entrar(u: Usuario, token: string) {
    localStorage.setItem('ym-usuario', JSON.stringify(u));
    localStorage.setItem('ym-token', token);
    setUsuario(u);
  }
  function salir() {
    localStorage.removeItem('ym-usuario');
    localStorage.removeItem('ym-token');
    setUsuario(null);
  }
  return [usuario, entrar, salir];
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
