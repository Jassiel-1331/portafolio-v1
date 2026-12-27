/**
 * Cambio de página: columnas de puntos del color de la página que llega cubren la pantalla, se hace el
 * cambio detrás y las mismas columnas siguen subiendo hasta despejarla. Usa los eventos de ClientRouter.
 */
import { azar, medir, pintar, type Lienzo } from './columnas';

const N = 13;
const COLORES: Record<string, string> = { celeste: '#b9dcf2', vino: '#2a0a1b', bermellon: '#ff5436', claro: '#f4f9fc' };

let canvas: HTMLCanvasElement | null = null;
let color = COLORES.claro;

/** Recorre las columnas de 0 a 1. `despejar` abre la pantalla en vez de cubrirla. */
function recorrer(ms: number, despejar: boolean) {
  const l = canvas && medir(canvas, innerWidth < 700 ? 8 : 11);
  if (!l) return Promise.resolve();
  const grados = Math.round(l.filas * 0.4);
  const retrasos = Array.from({ length: N }, (_, i) => azar(i * 3 + (despejar ? 40 : 7)) * 0.45);
  const cuadro = (p: number, l: Lienzo) =>
    pintar(
      l,
      retrasos.map((r, i) => ({
        x0: Math.round((i / N) * l.cols),
        x1: Math.round(((i + 1) / N) * l.cols),
        alto: ((p - r * 0.55) / 0.75) * (l.filas + grados),
      })),
      color,
      grados,
      despejar,
    );
  return new Promise<void>((listo) => {
    const t0 = performance.now();
    const paso = () => {
      const t = Math.min(1, (performance.now() - t0) / ms);
      cuadro(despejar ? 1 - (1 - t) ** 2 : t * t * (3 - 2 * t), l);
      if (t < 1) requestAnimationFrame(paso);
      else listo();
    };
    paso();
  });
}

const quieta = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

document.addEventListener('astro:before-preparation', (e) => {
  if (quieta()) return;
  const ev = e as Event & { loader: () => Promise<void>; newDocument: Document };
  const cargar = ev.loader;
  ev.loader = async () => {
    await cargar();
    color = COLORES[ev.newDocument?.getElementById('cabecera')?.dataset.fondo ?? 'claro'];
    canvas?.remove();
    canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:100;pointer-events:none';
    // Fuera de <body>, que se reemplaza en el cambio de página.
    document.documentElement.append(canvas);
    await recorrer(480, false);
  };
});

document.addEventListener('astro:page-load', async () => {
  if (!canvas) return;
  const este = canvas;
  await recorrer(620, true);
  este.remove();
  if (canvas === este) canvas = null;
});
