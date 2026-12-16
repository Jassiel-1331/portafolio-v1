/** Utilidades de animación para la app móvil de ejemplo. */
export const clamp = (v: number) => Math.min(1, Math.max(0, v));
export const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
export const ease = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
const nf = new Intl.NumberFormat('es-PA');
export const fmt = (n: number) => nf.format(Math.round(n));
