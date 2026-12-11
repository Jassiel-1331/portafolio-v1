/** Utilidades de animación y formato para FinCore (datos de ejemplo). */
export const clamp = (v: number) => Math.min(1, Math.max(0, v));
export const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
export const ease = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
const nf = new Intl.NumberFormat('es-PA', { maximumFractionDigits: 0 });
const df = new Intl.NumberFormat('es-PA', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const pf = new Intl.NumberFormat('es-PA', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
export const fmt = (n: number) => nf.format(Math.round(n));
export const money = (n: number) => `${n < 0 ? '−' : ''}B/. ${nf.format(Math.abs(Math.round(n)))}`;
export const dec = (n: number) => df.format(n);
export const pct = (n: number) => `${pf.format(n)} %`;
