import { useEffect, useState } from 'react';
import { Icon } from './icons';
import { soles } from './Reservar';
import { ReservaPendiente, ResultadoPago, pagarReserva, ReservaVencida, tokenizarTarjeta, tokenizarYape } from './api';

// FR-007: tarjeta de crédito o débito, o billetera Yape/Plin. Ambos se aprueban en el momento,
// dentro del plazo de 10 minutos (los pagos diferidos en agente quedan fuera del alcance).
type Medio = 'tarjeta' | 'yape';
const MEDIOS: { id: Medio; txt: string }[] = [
  { id: 'tarjeta', txt: 'Tarjeta de crédito o débito' }, { id: 'yape', txt: 'Yape / Plin' },
];
// T048 · FR-015: la demo pública solo acepta los datos del modo sandbox, para que nadie escriba una tarjeta real.
const TARJETAS_PRUEBA = ['4111111111111111', '4000000000000002', '4000000000000119'];
const CELULARES_PRUEBA = ['987654321', '987650002', '987650119'];
const CODIGO_PRUEBA = '123456';
const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

// PantallaPago (P03): pasos 8–10 de CU-01 (incluye CU-01.2 Pagar reserva) · avisos E03 y E04
export function Pago({
  reserva, espacio, fechaLarga, hora, onPagado, onCancelar, onBuscarOtra,
}: {
  reserva: ReservaPendiente; espacio: string; fechaLarga: string; hora: number;
  onPagado: (r: ResultadoPago) => void; onCancelar: () => void; onBuscarOtra: () => void;
}) {
  const [medio, setMedio] = useState<Medio>('tarjeta');
  const [numero, setNumero] = useState('');
  const [titular, setTitular] = useState('');
  const [venc, setVenc] = useState('');
  const [cvv, setCvv] = useState('');
  const [celular, setCelular] = useState('');
  const [codigo, setCodigo] = useState('');
  const [restante, setRestante] = useState(reserva.segundosRestantes);
  const [error, setError] = useState<string | null>(null);
  const [vencida, setVencida] = useState(reserva.segundosRestantes <= 0);
  const [procesando, setProcesando] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setRestante((r) => Math.max(0, r - 1)), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => { if (restante === 0) setVencida(true); }, [restante]);

  const [errorDatos, setErrorDatos] = useState<string | null>(null);

  /** Valida el formulario antes de tokenizar: un dato mal escrito no es un «pago rechazado». */
  function validar(): string | null {
    if (medio === 'yape') {
      if (!/^9\d{8}$/.test(celular.replace(/\D/g, ''))) return 'El celular debe tener 9 dígitos y empezar con 9.';
      if (!/^\d{6}$/.test(codigo.trim())) return 'El código de aprobación tiene 6 dígitos; lo generas en tu app Yape o Plin.';
      if (!CELULARES_PRUEBA.includes(celular.replace(/\D/g, '')) || codigo.trim() !== CODIGO_PRUEBA) {
        return 'Esta es una demo: usa el celular de prueba 987 654 321 y el código 123456.';
      }
      return null;
    }
    const digitos = numero.replace(/\D/g, '');
    if (digitos.length < 13 || digitos.length > 19) return 'El número de tarjeta debe tener entre 13 y 19 dígitos.';
    if (!TARJETAS_PRUEBA.includes(digitos)) return 'Esta es una demo: usa la tarjeta de prueba 4111 1111 1111 1111.';
    if (titular.trim().length < 3) return 'Escribe el nombre del titular como figura en la tarjeta.';
    const m = /^(0[1-9]|1[0-2])\/?(\d{2})$/.exec(venc.trim());
    if (!m) return 'El vencimiento debe tener el formato MM/AA.';
    const finDeMes = new Date(2000 + Number(m[2]), Number(m[1]), 0, 23, 59, 59);
    if (finDeMes.getTime() < Date.now()) return 'La tarjeta está vencida.';
    if (!/^\d{3,4}$/.test(cvv.trim())) return 'El CVV debe tener 3 o 4 dígitos.';
    return null;
  }

  async function pagar() {
    const problema = validar();
    setErrorDatos(problema);
    if (problema) return;
    setProcesando(true); setError(null);
    try {
      // RN-07: los datos de pago se tokenizan en el navegador; a la API solo viaja el token
      const tokenPago = medio === 'yape' ? tokenizarYape(celular, codigo) : tokenizarTarjeta(numero);
      onPagado(await pagarReserva(reserva.id, medio, tokenPago));
    } catch (e: any) {
      if (e instanceof ReservaVencida) setVencida(true);
      else setError(e.message);
    } finally { setProcesando(false); }
  }

  const horario = `${String(hora).padStart(2, '0')}:00 – ${String(hora + 1).padStart(2, '0')}:00`;

  if (vencida) {
    return (
      <div className="pago-estado">
        <span className="pago-estado__ico"><Icon.clock width={26} height={26} /></span>
        <h3>Se agotó el tiempo para pagar</h3>
        <p>Pasaron 10 minutos sin un pago aprobado, así que liberamos la franja <b>{horario}</b> de
          la {espacio} para otros clientes. No se realizó ningún cobro.</p>
        <div className="confirmar__acciones" style={{ justifyContent: 'center' }}>
          <button className="btn btn--primary" onClick={onBuscarOtra}>Buscar otra franja</button>
        </div>
      </div>
    );
  }

  return (
    <div className="pago">
      <div className={`pago__timer ${restante < 120 ? 'is-low' : ''}`}>
        <Icon.clock width={16} height={16} />
        <span>La franja está reservada para ti. Tiempo restante para pagar</span>
        <b>{mmss(restante)}</b>
      </div>

      <dl className="confirmar__datos">
        <div><dt>Reserva</dt><dd>{reserva.codigo} · <span className="tag-pend">Pendiente de pago</span></dd></div>
        <div><dt>Cancha</dt><dd>{espacio}</dd></div>
        <div><dt>Fecha y horario</dt><dd style={{ textTransform: 'capitalize' }}>{fechaLarga} · {horario}</dd></div>
      </dl>

      {error && (
        <div className="alerta alerta--error" role="alert">
          <Icon.alert width={18} height={18} />
          <div><b>El pago fue rechazado</b>
            <span>{error} No se realizó ningún cobro y la franja sigue reservada para ti; puedes intentar otra vez o con otro medio de pago.</span></div>
        </div>
      )}
      {errorDatos && (
        <div className="alerta alerta--warn" role="alert">
          <Icon.alert width={18} height={18} />
          <div><b>{medio === 'yape' ? 'Revisa los datos de Yape/Plin' : 'Revisa los datos de la tarjeta'}</b><span>{errorDatos}</span></div>
        </div>
      )}

      <div className="tabs" role="tablist" aria-label="Medio de pago">
        {MEDIOS.map((m) => (
          <button key={m.id} role="tab" aria-selected={medio === m.id}
            className={`tabs__item ${medio === m.id ? 'is-active' : ''}`}
            onClick={() => { setMedio(m.id); setErrorDatos(null); }}>{m.txt}</button>
        ))}
      </div>

      {medio === 'yape' ? (
        <>
          <div className="pago__form">
            <div className="field pago__full"><label htmlFor="cel">Celular afiliado a Yape o Plin</label>
              <div className="control control--bare"><input id="cel" inputMode="numeric" placeholder="9XX XXX XXX"
                value={celular} onChange={(e) => setCelular(e.target.value)} /></div></div>
            <div className="field pago__full"><label htmlFor="cod">Código de aprobación</label>
              <div className="control control--bare"><input id="cod" inputMode="numeric" placeholder="6 dígitos de tu app"
                value={codigo} onChange={(e) => setCodigo(e.target.value)} /></div></div>
          </div>
          <p className="pago__nota"><Icon.lock width={14} height={14} /> Genera el código en tu app Yape o Plin; lo valida la pasarela de pago y la plataforma no lo almacena.</p>
          <p className="pago__nota pago__nota--sandbox">Modo de prueba: celular 987 654 321 y código 123456 (aprobado) · celular 987 650 002 (sin saldo)</p>
        </>
      ) : (<>
      <div className="pago__form">
        <div className="field pago__full"><label htmlFor="num">Número de tarjeta</label>
          <div className="control control--bare"><input id="num" inputMode="numeric" placeholder="0000 0000 0000 0000"
            value={numero} onChange={(e) => setNumero(e.target.value)} /></div></div>
        <div className="field pago__full"><label htmlFor="tit">Titular</label>
          <div className="control control--bare"><input id="tit" placeholder="Como figura en la tarjeta"
            value={titular} onChange={(e) => setTitular(e.target.value)} /></div></div>
        <div className="field"><label htmlFor="ven">Vencimiento</label>
          <div className="control control--bare"><input id="ven" placeholder="MM/AA" value={venc} onChange={(e) => setVenc(e.target.value)} /></div></div>
        <div className="field"><label htmlFor="cvv">CVV</label>
          <div className="control control--bare"><input id="cvv" placeholder="•••" type="password" value={cvv} onChange={(e) => setCvv(e.target.value)} /></div></div>
      </div>
      <p className="pago__nota"><Icon.lock width={14} height={14} /> Los datos de la tarjeta se envían directamente a la pasarela de pago; la plataforma no los almacena.</p>
      <p className="pago__nota pago__nota--sandbox">Modo de prueba: 4111 1111 1111 1111 (aprobada) · 4000 0000 0000 0002 (rechazada)</p>
      </>)}

      <div className="confirmar__total"><span>Total a pagar</span><b>S/ {soles(reserva.precio)}</b></div>
      <div className="confirmar__acciones">
        <button className="btn-ghost" onClick={onCancelar}>Cancelar reserva</button>
        <button className="btn btn--primary" disabled={procesando} onClick={pagar}>
          {procesando ? 'Procesando…' : error ? `Reintentar pago` : `Pagar S/ ${soles(reserva.precio)}`}
        </button>
      </div>
    </div>
  );
}
