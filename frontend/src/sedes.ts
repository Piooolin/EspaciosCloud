// specs/005 · Sedes de la demo (FR-032: ubicaciones y direcciones FICTICIAS, en distritos reales de Lima).
// La API no guarda ubicaciones: cada sede se enlaza al id de su espacio (plan D4), igual que las fotos.
export interface Sede {
  espacioId: number;
  letra: string;
  nombre: string;
  distrito: string;
  direccion: string;
  referencia: string;
  lat: number;
  lng: number;
  horario: string;
  servicios: string[];
}

// Igual al rango de franjas que ofrece el sistema (8:00 a 22:00).
const HORARIO = 'Lunes a domingo · 8:00 – 22:00';

export const SEDES: Sede[] = [
  {
    espacioId: 1, letra: 'A', nombre: 'Sede Surco', distrito: 'Santiago de Surco',
    direccion: 'Calle Los Arqueros 245', referencia: 'A dos cuadras del parque principal',
    lat: -12.1338, lng: -76.9906, horario: HORARIO,
    servicios: ['Estacionamiento', 'Vestuarios con duchas', 'Iluminación LED', 'Cafetería', 'Alquiler de chalecos'],
  },
  {
    espacioId: 2, letra: 'B', nombre: 'Sede Miraflores', distrito: 'Miraflores',
    direccion: 'Jr. Las Gaviotas 118', referencia: 'Frente a la ciclovía',
    lat: -12.1180, lng: -77.0245, horario: HORARIO,
    servicios: ['Vestuarios', 'Iluminación LED', 'Wi-Fi', 'Alquiler de balones', 'Bicicletero'],
  },
  {
    espacioId: 3, letra: 'C', nombre: 'Sede San Borja', distrito: 'San Borja',
    direccion: 'Av. Los Halcones 860', referencia: 'Junto al complejo deportivo municipal',
    lat: -12.0975, lng: -76.9990, horario: HORARIO,
    servicios: ['Estacionamiento', 'Vestuarios con duchas', 'Tribuna', 'Iluminación LED', 'Primeros auxilios'],
  },
];

export const sedeDe = (espacioId: number) => SEDES.find((s) => s.espacioId === espacioId) ?? null;

export const comoLlegar = (s: Sede) =>
  `https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lng}`;
