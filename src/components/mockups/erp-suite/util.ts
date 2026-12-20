/** Utilidades de animación para el ERP de ejemplo. */
export const clamp = (v: number) => Math.min(1, Math.max(0, v));
export const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
export const ease = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
const nf = new Intl.NumberFormat('es-PA');
export const fmt = (n: number) => nf.format(Math.round(n));
const mf = new Intl.NumberFormat('es-PA', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const money = (n: number) => `B/. ${mf.format(n)}`;
