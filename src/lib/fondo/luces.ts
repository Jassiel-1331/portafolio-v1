/**
 * Fondo de la página: vacío, con pocas luces.
 *
 * Cada luz nace en un punto de un elemento con data-luz y queda por detrás de él. La retícula solo existe donde la
 * luz la alcanza y se apaga con ella; nunca pasa por detrás de un texto. Las aristas de cada marco siguen un poco
 * más allá y se desvanecen.
 *
 * Todo se dibuja una sola vez por tamaño de ventana, en lienzos: después solo cambian posición y opacidad. No se usan
 * degradados ni desenfoques de CSS porque obligan a la tarjeta gráfica a preparar un programa la primera vez que
 * aparecen, y en equipos con gráfica integrada eso congelaba el primer scroll.
 */
import { azar, color, contorno, densidad, fino, lim, mezcla, suave } from '../trazo';

type Caja = [x0: number, y0: number, x1: number, y1: number];

interface Elipse {
  x: number;
  y: number;
  rx: number;
  ry: number;
  cos: number;
  sen: number;
}
/** Cuadrado de la distancia al centro, con 1 en el borde de la elipse. */
const lejos = (e: Elipse, x: number, y: number) => {
  const [p, q] = [x - e.x, y - e.y];
  return ((p * e.cos + q * e.sen) / e.rx) ** 2 + ((q * e.cos - p * e.sen) / e.ry) ** 2;
};

function lienzo(padre: HTMLElement, clase: string, [x, y, x1, y1]: Caja, escala: number) {
  const c = document.createElement('canvas');
  c.className = clase;
  c.width = Math.max(1, Math.round((x1 - x) * escala));
  c.height = Math.max(1, Math.round((y1 - y) * escala));
  Object.assign(c.style, { left: `${x}px`, top: `${y}px`, width: `${x1 - x}px`, height: `${y1 - y}px` });
  return padre.appendChild(c);
}

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** Resplandor a media resolución, con algo de grano para que no se noten escalones de color. */
export function resplandor(padre: HTMLElement, e: Elipse, tinta: string, fuerza: number) {
  const ex = Math.hypot(e.rx * e.cos, e.ry * e.sen);
  const ey = Math.hypot(e.rx * e.sen, e.ry * e.cos);
  const cv = lienzo(padre, 'resplandor', [e.x - ex, e.y - ey, e.x + ex, e.y + ey], 0.5);
  const x = cv.getContext('2d')!;
  const { width: w, height: h } = cv;
  const im = x.createImageData(w, h);
  const r = azar(77);
  const base = rgb(tinta);
  const clara = rgb(color('tinta'));
  for (let j = 0, o = 0; j < h; j++) {
    for (let i = 0; i < w; i++, o += 4) {
      const q = lejos(e, e.x + (((i + 0.5) / w) * 2 - 1) * ex, e.y + (((j + 0.5) / h) * 2 - 1) * ey);
      if (q >= 1) continue;
      const f = (1 - q) ** 2.4;
      const nucleo = q * 7 < 1 ? (1 - q * 7) ** 2 : 0;
      for (let n = 0; n < 3; n++) im.data[o + n] = mezcla(base[n], clara[n], nucleo * 0.22);
      const grano = (r() + r() - 1) * 2.4 * Math.min(1, f * 60);
      im.data[o + 3] = lim((f * 0.8 + nucleo * 0.2) * fuerza * 255 + grano + 0.5, 0, 255);
    }
  }
  x.putImageData(im, 0, 0);
  return cv;
}

/** De vez en cuando, una línea de luz bordea una casilla vacía de la zona iluminada. */
class Paseo {
  private cv: HTMLCanvasElement;
  private x: CanvasRenderingContext2D;
  private r: () => number;
  private desde = performance.now() - 3500;
  private dura = 5;
  private origen = 0;
  private w = 0;
  private h = 0;

  constructor(
    capa: HTMLElement,
    private casillas: Caja[],
    private tinta: string,
    n: number,
  ) {
    this.cv = lienzo(capa, 'paseo', [0, 0, 1, 1], 1);
    this.x = this.cv.getContext('2d')!;
    this.r = azar(n * 31 + 7);
  }
  pintar(ahora: number) {
    const s = (ahora - this.desde) / 1000;
    const d = densidad();
    if (s > this.dura) {
      const [a, b, a1, b1] = this.casillas[Math.floor(this.r() * this.casillas.length)];
      this.w = a1 - a + 1;
      this.h = b1 - b + 1;
      this.desde = ahora;
      this.dura = 6 + this.r() * 4;
      this.origen = Math.floor(this.r() * 4) / 4;
      Object.assign(this.cv.style, { left: `${a}px`, top: `${b}px`, width: `${this.w}px`, height: `${this.h}px` });
      this.cv.width = Math.round(this.w * d);
      this.cv.height = Math.round(this.h * d);
      return;
    }
    if (s > 4.6 || !this.w) return;
    const { x, origen, tinta } = this;
    const todo = [0, 0, this.w, this.h] as const;
    const k = suave(s / 2.4);
    x.setTransform(d, 0, 0, d, 0, 0);
    x.clearRect(0, 0, this.w, this.h);
    contorno(x, todo, origen, origen + k, { tinta, grueso: fino(1.25), alfa: 0.5 * (1 - suave((s - 2.9) / 1.6)) });
    if (k < 1) contorno(x, todo, origen + Math.max(0, k - 0.3), origen + k, { tinta, grueso: fino(2), estela: true });
  }
}

interface Luz {
  y: number;
  fase: number;
  halo: HTMLCanvasElement;
  red: HTMLCanvasElement;
  paseo: Paseo | null;
}

export class Luces {
  private capa: HTMLElement;
  private luces: Luz[] = [];
  private nace = performance.now();

  constructor(
    private pagina: HTMLElement,
    private quieto: boolean,
  ) {
    this.capa = document.createElement('div');
    this.capa.className = 'luces';
    this.capa.setAttribute('aria-hidden', 'true');
    pagina.prepend(this.capa);
  }

  /** Dibuja el fondo para el tamaño actual. `modulo` es el lado del módulo, en px. */
  medir(modulo: number, estrecho: boolean) {
    const { capa, pagina } = this;
    capa.textContent = '';
    this.luces = [];
    // Los textos que aún no han entrado están desplazados: se miden en su sitio final.
    pagina.classList.add('midiendo');
    const o = pagina.getBoundingClientRect();
    const caja = (e: Element, m = 0): Caja => {
      const b = e.getBoundingClientRect();
      return [b.left - o.left - m, b.top - o.top - m, b.right - o.left + m, b.bottom - o.top + m];
    };
    const cajas = (sel: string, m = 0) => [...pagina.querySelectorAll(sel)].filter((e) => e.clientHeight).map((e) => caja(e, m));
    const textos = cajas('[data-texto]', 16);
    const marcos = cajas('[data-marco]');
    const ocupado = [...textos, ...marcos, ...cajas('[data-escalera]')];
    const focos = [...pagina.querySelectorAll<HTMLElement>('[data-luz]')].map((el) => ({ el, caja: caja(el) }));
    pagina.classList.remove('midiendo');

    const [ancho, alto] = [o.width, o.height];
    const U = modulo;
    const d = densidad();
    const linea = fino(1);
    const px = (v: number) => Math.round(v * d) / d;
    const toca = (l: Caja[], a: number, b: number, c: number, e: number) => l.some((z) => a < z[2] - 0.5 && c > z[0] + 0.5 && b < z[3] - 0.5 && e > z[1] + 0.5);
    const claro = color('tinta');
    /** Traza segmentos en un lienzo situado en (X, Y), saltándose los textos. */
    const rayador = (cv: HTMLCanvasElement, X: number, Y: number) => {
      const x = cv.getContext('2d')!;
      x.scale(d, d);
      x.fillStyle = claro;
      return (a: number, b: number, c: number, e: number, alfa: number) => {
        if (alfa < 0.006 || toca(textos, a, b, c + 0.1, e + 0.1)) return;
        x.globalAlpha = alfa;
        if (b === e) x.fillRect(px(a - X), px(b - Y), px(c - X) - px(a - X), linea);
        else x.fillRect(px(a - X), px(b - Y), linea, px(e - Y) - px(b - Y));
      };
    };

    for (const [a, b, c, e] of marcos) {
      const m = U * 1.25;
      const zona: Caja = [Math.max(0, a - m), Math.max(0, b - m), Math.min(ancho, c + m), Math.min(alto, e + m)];
      const raya = rayador(lienzo(capa, 'guia', zona, d), zona[0], zona[1]);
      const n = 16;
      const s = m / n;
      for (let i = 0; i < n; i++) {
        const alfa = 0.2 * (1 - i / n) ** 1.6;
        for (const y of [b, e - 1]) {
          raya(a - (i + 1) * s, y, a - i * s, y, alfa);
          raya(c + i * s, y, c + (i + 1) * s, y, alfa);
        }
        for (const x of [a, c - 1]) {
          raya(x, b - (i + 1) * s, x, b - i * s, alfa);
          raya(x, e + i * s, x, e + (i + 1) * s, alfa);
        }
      }
    }

    focos.forEach(({ el, caja: [a, b, c, e] }, n) => {
      const [cx, cy, rx, ry, giro, fuerza] = el.dataset.luz!.split(',').map(Number);
      const k = estrecho ? 0.66 : 1;
      const g = (giro * Math.PI) / 180;
      const foco: Elipse = { x: mezcla(a, c, cx), y: mezcla(b, e, cy), rx: rx * U * k, ry: ry * U * k, cos: Math.cos(g), sen: Math.sin(g) };
      const tinta = color(el.dataset.color ?? 'tinta');
      const halo = resplandor(capa, foco, tinta, fuerza);
      const luz = (x: number, y: number) => Math.max(0, 1 - lejos(foco, x, y)) ** 1.3;

      const ex = Math.hypot(foco.rx * foco.cos, foco.ry * foco.sen);
      const ey = Math.hypot(foco.rx * foco.sen, foco.ry * foco.cos);
      const [X, Y, X1, Y1]: Caja = [Math.max(0, foco.x - ex), Math.max(0, foco.y - ey), Math.min(ancho, foco.x + ex), Math.min(alto, foco.y + ey)];
      const red = lienzo(capa, 'red', [X, Y, X1, Y1], d);
      const raya = rayador(red, X, Y);
      // La retícula se alinea con el marco del que sale la luz.
      const ox = a - Math.ceil(a / U) * U;
      const oy = b - Math.ceil(b / U) * U;
      const s = U / 6;
      for (let y = oy + Math.ceil((Y - oy) / U) * U; y < Y1; y += U)
        for (let x = X; x < X1; x += s) if (!toca(marcos, x, y - 1, x + s, y + 1)) raya(x, y, x + s, y, luz(x + s / 2, y) * 0.17);
      for (let x = ox + Math.ceil((X - ox) / U) * U; x < X1; x += U)
        for (let y = Y; y < Y1; y += s) if (!toca(marcos, x - 1, y, x + 1, y + s)) raya(x, y, x, y + s, luz(x, y + s / 2) * 0.17);

      const casillas: Caja[] = [];
      for (let x = ox + Math.floor((X - ox) / U) * U; x < X1; x += U)
        for (let y = oy + Math.floor((Y - oy) / U) * U; y < Y1; y += U)
          for (const [m, q] of [[1, 1], [2, 1], [1, 2], [2, 2]]) {
            const [xf, yf] = [x + m * U, y + q * U];
            if (x > -1 && y >= 0 && xf < ancho + 1 && yf <= alto && luz((x + xf) / 2, (y + yf) / 2) > 0.28 && !toca(ocupado, x, y, xf, yf)) casillas.push([x, y, xf, yf]);
          }
      this.luces.push({ y: foco.y, fase: n * 2.1, halo, red, paseo: casillas.length && !this.quieto ? new Paseo(capa, casillas, tinta, n) : null });
    });
    this.pintar(performance.now(), modulo);
  }

  /** Enciende las luces cercanas al centro de la ventana y las mueve despacio. */
  pintar(ahora: number, modulo: number) {
    const t = this.quieto ? 0 : ahora / 1000;
    const abre = this.quieto ? 1 : suave((ahora - this.nace - 200) / 2000);
    const arriba = this.pagina.getBoundingClientRect().top;
    for (const l of this.luces) {
      const y = (l.y + arriba) / innerHeight;
      const k = suave(1.55 - Math.abs(y - 0.5) * 1.5) * abre;
      if (!k && l.halo.style.opacity === '0') continue;
      l.halo.style.opacity = k ? (k * (0.88 + 0.12 * Math.sin(t * 0.5 + l.fase))).toFixed(3) : '0';
      l.red.style.opacity = k.toFixed(3);
      if (this.quieto) continue;
      const dx = Math.sin(t * 0.23 + l.fase) * 0.45 * modulo;
      const dy = (Math.cos(t * 0.19 + l.fase) * 0.3 - (y - 0.5) * 0.7) * modulo;
      l.halo.style.transform = `translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0)`;
      if (k > 0.3) l.paseo?.pintar(ahora);
    }
  }
}
