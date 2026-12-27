/**
 * Columnas de puntos que suben, como el agua en una esclusa.
 *
 * Una retícula de puntos en la que cada columna ancha tiene su propia altura. Por debajo del frente
 * el color es pleno; hacia arriba los puntos van de grandes a pequeños hasta desaparecer.
 * La usan las transiciones entre secciones (Subida.astro) y la línea de tiempo (Trayectoria.astro).
 */
export interface Tramo {
  /** Inicio y fin de la columna, en celdas. */
  x0: number;
  x1: number;
  /** Altura del frente, en celdas desde abajo. Puede ser negativa (aún no entra). */
  alto: number;
}

export interface Lienzo {
  ctx: CanvasRenderingContext2D;
  /** Tamaño en celdas. */
  cols: number;
  filas: number;
  celda: number;
  ancho: number;
  alto: number;
}

/** Ajusta el lienzo a su caja y devuelve las medidas de la retícula. */
export function medir(canvas: HTMLCanvasElement, celda = 9): Lienzo | null {
  const ctx = canvas.getContext('2d');
  const ancho = canvas.clientWidth;
  const alto = canvas.clientHeight;
  if (!ctx || !ancho || !alto) return null;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(ancho * dpr);
  canvas.height = Math.round(alto * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, ancho, alto, celda, cols: Math.ceil(ancho / celda), filas: Math.ceil(alto / celda) };
}

/**
 * Pinta las columnas. `degradado` es cuántas filas tardan los puntos en desaparecer.
 * Con `calar`, el lienzo queda lleno de color y las columnas lo van vaciando.
 */
export function pintar(l: Lienzo, tramos: Tramo[], color: string, degradado: number, calar = false) {
  const { ctx, celda, filas, cols, ancho, alto } = l;
  ctx.clearRect(0, 0, ancho, alto);
  ctx.fillStyle = color;
  if (calar) {
    ctx.fillRect(0, 0, ancho, alto);
    ctx.globalCompositeOperation = 'destination-out';
  }
  ctx.beginPath();
  for (const t of tramos) {
    const lleno = Math.max(0, Math.min(filas, Math.floor(t.alto - degradado)));
    if (lleno > 0) ctx.rect(t.x0 * celda, alto - lleno * celda, (t.x1 - t.x0) * celda, lleno * celda);
    const fin = Math.min(filas, Math.ceil(t.alto));
    for (let f = lleno; f < fin; f++) {
      const v = Math.min(1, (t.alto - f - 0.5) / degradado);
      if (v <= 0.015) continue;
      // Con v = 1 los puntos se tocan y cubren la celda; al bajar quedan sueltos y cada vez más chicos.
      const r = celda * 0.74 * Math.pow(v, 0.62);
      const y = alto - (f + 0.5) * celda;
      for (let c = t.x0; c < t.x1 && c < cols; c++) {
        const x = (c + 0.5) * celda;
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, 6.2832);
      }
    }
  }
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
}

/** Número pseudoaleatorio estable a partir de una semilla (0 a 1). */
export function azar(n: number) {
  const s = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Por sección, altura (en la ventana) hasta la que ya subió su color en una posición horizontal. */
export const frentes = new Map<HTMLElement, (x: number) => number>();
