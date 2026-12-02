// T045 · FR-014: las reglas de tiempo (antelación, hora pico/valle, plazo de pago) usan la hora de Lima,
// aunque el servidor en la nube corra en UTC. Se importa primero en main.ts, antes de crear cualquier fecha.
process.env.TZ = process.env.TZ || 'America/Lima';
