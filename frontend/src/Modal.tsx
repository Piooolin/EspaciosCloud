import { useEffect, useRef } from 'react';
import { Icon } from './icons';

export function Modal({
  titulo,
  onClose,
  children,
  ancho = 460,
}: {
  titulo: string;
  onClose: () => void;
  children: React.ReactNode;
  ancho?: number;
}) {
  const cerrarRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    cerrarRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <div className="scrim" onMouseDown={onClose}>
      <div
        className="modal"
        style={{ maxWidth: ancho }}
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <header className="modal__head">
          <h2>{titulo}</h2>
          <button ref={cerrarRef} className="modal__x" onClick={onClose} aria-label="Cerrar">
            <Icon.x width={18} height={18} />
          </button>
        </header>
        <div className="modal__body">{children}</div>
      </div>
    </div>
  );
}
