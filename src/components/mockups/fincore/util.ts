/** Utilidades de animación y formato para FinCore. */
export const clamp = (v: number) => Math.min(1, Math.max(0, v));
export const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
export const ease = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
const df = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const pf = new Intl.NumberFormat('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
/** Formato contable de FinCore: 9,311,000.00 y negativos entre paréntesis. */
export const acc = (n: number) => (n < 0 ? `(${df.format(Math.abs(n))})` : df.format(n));
export const pct = (n: number) => `${pf.format(n)} %`;
