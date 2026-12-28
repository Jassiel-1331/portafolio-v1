/**
 * Marco: una luz recorre el borde, el borde queda trazado y después aparece el contenido (un dibujo hecho de
 * cajas de línea, una app de muestra o el formulario). Nada se rellena: todo es contorno.
 *
 * En el HTML: data-marco, data-color (token de global.css) y, si lleva dibujo, data-dibujo.
 */
import { dibujos, type Pincel } from '../dibujos';
import { azar, color, contorno, densidad, fino, lim, mezcla, suave } from '../trazo';

const CELDAS = 6; // por módulo

export class Marco {
  readonly el: HTMLElement;
  /** Se ve algo del marco en la ventana. */
  dentro = false;
  /** Avance del borde cuando lo marca quien lo contiene (el formulario); -1 si el borde se traza solo. */
  meta = -1;
  private lleno = 0;
  private x: CanvasRenderingContext2D;
  private contenido: HTMLElement | null;
  private r: () => number;
  private origen: number;
  private dura: number;
  private inicio: number;
  private vuelta = 0;
  private w = 0;
  private h = 0;
  private modulo = 96;
  private tinta = { propia: '', clara: '', media: '', baja: '', linea: '', fondo: '' };

  constructor(
    el: HTMLElement,
    private quieto: boolean,
  ) {
    this.el = el;
    this.contenido = el.querySelector('[data-contenido]');
    const lienzo = el.querySelector<HTMLCanvasElement>(':scope > canvas') ?? el.appendChild(document.createElement('canvas'));
    lienzo.setAttribute('aria-hidden', 'true');
    this.x = lienzo.getContext('2d')!;
    const nombre = el.dataset.dibujo ?? el.dataset.color ?? '';
    this.r = azar(nombre.length * 7 + 3);
    this.origen = this.r() < 0.5 ? 0 : 0.5;
    this.dura = this.contenido ? 800 : 1300 + this.r() * 500;
    this.inicio = quieto ? -1e9 : 0;
  }

  get empezado() {
    return this.inicio !== 0;
  }
  empezar(ahora: number) {
    this.inicio ||= ahora;
  }
  /** La luz da una vuelta al borde (al pasar el ratón). */
  rodear(ahora: number) {
    if (this.inicio && ahora - this.vuelta > 2400) this.vuelta = ahora;
  }

  medir(modulo: number) {
    this.modulo = modulo;
    this.w = this.el.clientWidth;
    this.h = this.el.clientHeight;
    const c = this.x.canvas;
    c.width = Math.round(this.w * densidad());
    c.height = Math.round(this.h * densidad());
    this.tinta = {
      propia: color(this.el.dataset.color ?? 'tinta'),
      clara: color('tinta'),
      media: color('suave'),
      baja: color('bajo'),
      linea: color('linea'),
      fondo: color('fondo'),
    };
  }

  pintar(ahora: number) {
    const { x, w, h, tinta, origen } = this;
    if (!w || !h) return;
    const d = densidad();
    const g = fino(1.25);
    const t = ahora - this.inicio;
    const p = t / this.dura;
    // Una app de muestra no se hace esperar tanto como un dibujo.
    const entra = suave(this.contenido ? (p - 0.35) / 0.65 : (p - 0.75) / 0.8);
    const todo = [0, 0, w, h] as const;
    x.setTransform(d, 0, 0, d, 0, 0);
    x.clearRect(0, 0, w, h);

    const dibujo = dibujos[this.el.dataset.dibujo ?? ''];
    if (dibujo && entra > 0) {
      const q = this.modulo / CELDAS;
      const px = (v: number) => Math.round(v * q * d) / d;
      // Deja pasar un poco de la luz que haya detrás.
      x.fillStyle = tinta.fondo;
      x.globalAlpha = entra * 0.8;
      x.fillRect(0, 0, w, h);
      const pincel: Pincel = {
        caja(X, Y, A, B, c, al) {
          const [a, b, m, n] = [px(X), px(Y), px(A), px(B)];
          x.globalAlpha = al * entra;
          x.fillStyle = c;
          x.fillRect(a, b, m, g);
          x.fillRect(a, b + n - g, m, g);
          x.fillRect(a, b + g, g, n - 2 * g);
          x.fillRect(a + m - g, b + g, g, n - 2 * g);
        },
        traza(X, Y, A, B, c, k, al = 1) {
          if (k > 0 && al > 0) contorno(x, [px(X), px(Y), px(A), px(B)], 0, Math.min(1, k), { tinta: c, grueso: g * 1.5, alfa: al * entra });
        },
        linea(X, Y, X1, Y1, c, al) {
          if (al <= 0) return;
          x.globalAlpha = al * entra;
          x.fillStyle = c;
          x.fillRect(px(Math.min(X, X1)), px(Math.min(Y, Y1)), Math.max(g, px(Math.abs(X1 - X))), Math.max(g, px(Math.abs(Y1 - Y))));
        },
      };
      dibujo(pincel, { W: w / q, H: h / q, t: Math.max(0, t - this.dura) / 1000, tinta, quieto: this.quieto });
    }
    if (this.contenido && this.contenido.style.opacity !== '1') this.contenido.style.opacity = entra >= 1 ? '1' : Math.max(0.002, entra).toFixed(3); // ver [data-contenido] en global.css

    contorno(x, todo, 0, 1, { tinta: tinta.linea, grueso: g });
    if (this.meta >= 0) {
      this.lleno = Math.abs(this.meta - this.lleno) < 0.002 || this.quieto ? this.meta : mezcla(this.lleno, this.meta, 0.09);
      if (this.lleno) contorno(x, todo, 0, lim(this.lleno), { tinta: tinta.propia, grueso: g * 1.6 });
      return;
    }
    const k = suave(p);
    contorno(x, todo, origen, origen + k, { tinta: tinta.propia, grueso: g * 1.3, alfa: mezcla(1, 0.55, entra) });
    if (p < 1) contorno(x, todo, origen + Math.max(0, k - 0.22), origen + k, { tinta: tinta.clara, grueso: g * 2, estela: true });
    if (this.quieto) return;
    // Muy de vez en cuando la luz vuelve a dar la vuelta.
    this.vuelta ||= this.inicio + this.dura + 6000 + this.r() * 5000;
    const f = (ahora - this.vuelta) / 2200;
    if (f > 0 && f < 1.25) {
      contorno(x, todo, origen + Math.max(0, f * 1.2 - 0.22), origen + Math.max(0.001, f * 1.2), {
        tinta: tinta.propia,
        grueso: g * 2,
        alfa: 1 - suave((f - 1) / 0.25),
        estela: true,
      });
    } else if (f >= 1.25) this.vuelta = ahora + 9000 + this.r() * 8000;
  }
}
