// specs/004 · Fotos libres (Unsplash) servidas desde frontend/public/img; créditos en README.md.
// BASE_URL hace que funcionen en local (/) y en GitHub Pages (/EspaciosCloud/).
const BASE_IMG = ((import.meta as any).env?.BASE_URL || '/') + 'img/';

export const foto = (archivo: string) => BASE_IMG + archivo;

// La API no guarda imágenes: cada cancha toma una foto fija según su id (plan D4).
const CANCHAS = ['cancha-a.jpg', 'cancha-b.jpg', 'cancha-c.jpg'];
export const fotoCancha = (id: number) => foto(CANCHAS[(id - 1) % CANCHAS.length]);

// Precio más bajo posible de una cancha: el factor dinámico nunca baja de 0.70 (principio V).
export const precioDesde = (tarifaBase: number) => Math.round(tarifaBase * 0.7 * 100) / 100;
