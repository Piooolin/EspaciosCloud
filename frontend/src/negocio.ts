// specs/006 · Datos del negocio (FR-038: TODOS FICTICIOS, demo de portafolio).
// El correo usa el dominio reservado .example, que no existe; teléfono, WhatsApp y redes no enlazan a nada real.
export const NEGOCIO = {
  marca: 'EspaciosCloud',
  razonSocial: 'EspaciosCloud S.A.C.',
  ruc: '20999999991',
  domicilio: 'Calle Los Arqueros 245, Santiago de Surco, Lima',
  correo: 'hola@espacioscloud.example',
  correoReservas: 'reservas@espacioscloud.example',
  correoPrivacidad: 'privacidad@espacioscloud.example',
  correoReclamos: 'reclamos@espacioscloud.example',
  telefono: '(01) 555-0100',
  whatsapp: '+51 900 000 123',
  atencion: 'Lunes a domingo · 8:00 – 22:00', // espacios duros: el horario no se corta
  respuesta: 'Respondemos en menos de 24 horas',
};

export type RedId = 'instagram' | 'facebook' | 'tiktok' | 'youtube';
export const REDES: { id: RedId; nombre: string; usuario: string }[] = [
  { id: 'instagram', nombre: 'Instagram', usuario: '@espacioscloud.pe' },
  { id: 'facebook', nombre: 'Facebook', usuario: '/EspaciosCloud' },
  { id: 'tiktok', nombre: 'TikTok', usuario: '@espacioscloud' },
  { id: 'youtube', nombre: 'YouTube', usuario: '@EspaciosCloud' },
];

export type DocLegal = 'privacidad' | 'terminos' | 'reclamaciones';

// Plan D4: al pulsar un contacto o una red se avisa que es ficticio (lo muestra App con un toast).
export const EVENTO_FICTICIO = 'ec-dato-ficticio';
export function avisarFicticio(dato: string) {
  window.dispatchEvent(new CustomEvent(EVENTO_FICTICIO, { detail: dato }));
}
