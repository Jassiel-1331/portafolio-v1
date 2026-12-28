/** Utilidades de dibujo compartidas por el fondo, los marcos y la trayectoria. */

export const lim = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
/** Paso suave de 0 a 1. */
export const suave = (x: number) => {
  const t = lim(x);
  return t * t * (3 - 2 * t);
};
export const mezcla = (a: number, b: number, t: number) => a + (b - a) * t;

/** Azar con semilla: la misma página se dibuja igual en cada visita. */
export function azar(semilla: number) {
  let s = semilla;
  return () => {
    s = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9) | 0;
    return (s >>> 0) / 4294967296;
  };
}

/** Colores del sitio leídos de los tokens de global.css. */
export const color = (nombre: string) => getComputedStyle(document.documentElement).getPropertyValue(`--${nombre}`).trim();

export const densidad = () => Math.min(2, devicePixelRatio || 1);
/** Grosor en px CSS que cae en píxeles enteros de la pantalla. */
export const fino = (px: number) => Math.max(1, Math.round(px * densidad())) / densidad();

/**
 * Contorno de un rectángulo entre dos fracciones de su perímetro (0 = esquina superior izquierda, en sentido
 * horario). Con `estela`, la línea nace transparente y termina encendida.
 */
export function contorno(
  x: CanvasRenderingContext2D,
  [a, b, w, h]: readonly [number, number, number, number],
  de: number,
  hasta: number,
  { tinta, grueso, alfa = 1, estela = false }: { tinta: string; grueso: number; alfa?: number; estela?: boolean },
) {
  const perimetro = 2 * (w + h);
  const lados = [
    { ini: 0, largo: w, rect: (p: number, q: number) => [a + p, b, q - p, grueso] },
    { ini: w, largo: h, rect: (p: number, q: number) => [a + w - grueso, b + p, grueso, q - p] },
    { ini: w + h, largo: w, rect: (p: number, q: number) => [a + w - q, b + h - grueso, q - p, grueso] },
    { ini: 2 * w + h, largo: h, rect: (p: number, q: number) => [a, b + h - q, grueso, q - p] },
  ];
  const tramo = (d0: number, d1: number) => {
    for (const { ini, largo, rect } of lados) {
      const p = Math.max(d0, ini) - ini;
      const q = Math.min(d1, ini + largo) - ini;
      if (q > p) x.fillRect(...(rect(p, q) as [number, number, number, number]));
    }
  };
  x.fillStyle = tinta;
  const n = estela ? 18 : 1;
  const d = (hasta - de) / n;
  for (let i = 0; i < n; i++) {
    const vuelta = Math.floor(de + d * i);
    const u = de + d * i - vuelta;
    const v = u + d;
    x.globalAlpha = estela ? alfa * ((i + 1) / n) ** 1.6 : alfa;
    tramo(u * perimetro, Math.min(1, v) * perimetro);
    if (v > 1) tramo(0, (v - 1) * perimetro);
  }
  x.globalAlpha = 1;
}
