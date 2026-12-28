/**
 * Trayectoria: una sola línea que sube en escalones a medida que se baja por la página, con una luz en la punta.
 * El texto de cada peldaño se lee siempre y se aclara cuando la línea llega a él.
 */
import { color, densidad, fino, lim, mezcla, suave } from '../trazo';
import { resplandor } from './luces';

interface Tramo {
  de: [number, number];
  a: [number, number];
  largo: number;
  tinta: string;
}

export class Escalera {
  private punta!: HTMLCanvasElement;
  private x!: CanvasRenderingContext2D;
  private tramos: Tramo[] = [];
  private total = 0;
  private llegadas: number[] = [];
  private avance = -1;
  private w = 0;
  private h = 0;
  private peldanos: HTMLElement[];

  constructor(
    private el: HTMLElement,
    private quieto: boolean,
  ) {
    this.peldanos = [...el.parentElement!.querySelectorAll<HTMLElement>('[data-peldano]')];
  }

  medir(modulo: number) {
    const { el, peldanos } = this;
    this.w = el.clientWidth;
    this.h = el.clientHeight;
    this.avance = -1;
    // En pantallas angostas la trayectoria es una lista y la línea no se dibuja.
    if (!this.w) return;
    el.textContent = '';
    const radio = modulo * 2.2;
    this.punta = resplandor(el, { x: 0, y: 0, rx: radio, ry: radio, cos: 1, sen: 0 }, color('acento'), 0.2);
    const lienzo = el.appendChild(document.createElement('canvas'));
    lienzo.width = Math.round(this.w * densidad());
    lienzo.height = Math.round(this.h * densidad());
    lienzo.className = 'escalones';
    this.x = lienzo.getContext('2d')!;

    const suelo = this.h - 3;
    const alza = (this.h - 6) / peldanos.length;
    const tramo = (de: [number, number], a: [number, number], tinta: string): Tramo => ({ de, a, tinta, largo: Math.abs(a[0] - de[0]) + Math.abs(a[1] - de[1]) });
    const tinta = color('acento');
    this.tramos = [tramo([0, suelo], [modulo, suelo], tinta)];
    peldanos.forEach((_, i) => {
      const x = modulo * (1 + i * 2);
      const y = suelo - alza * (i + 1);
      this.tramos.push(tramo([x, y + alza], [x, y], tinta), tramo([x, y], [i === peldanos.length - 1 ? this.w : x + 2 * modulo, y], tinta));
    });
    this.total = this.tramos.reduce((s, t) => s + t.largo, 0);
    this.llegadas = peldanos.map((_, i) => modulo * (1.35 + i * 2) + alza * (i + 1));
  }

  pintar() {
    if (!this.w) return;
    const b = this.el.getBoundingClientRect();
    if (this.avance >= 0 && (b.top > innerHeight || b.bottom < 0)) return;
    const meta = this.quieto ? 1 : lim((innerHeight * 0.86 - b.top) / (innerHeight * 0.6));
    const p = this.avance < 0 || Math.abs(meta - this.avance) < 0.0004 ? meta : mezcla(this.avance, meta, 0.14);
    if (p === this.avance) return;
    this.avance = p;

    const { x, w, h } = this;
    const d = densidad();
    const g = fino(1.25);
    const gris = color('linea');
    x.setTransform(d, 0, 0, d, 0, 0);
    x.clearRect(0, 0, w, h);
    const recta = ([a, b0]: [number, number], [a1, b1]: [number, number], tinta: string, grueso: number) => {
      x.fillStyle = tinta;
      x.fillRect(Math.min(a, a1), Math.min(b0, b1), Math.max(grueso, Math.abs(a1 - a) + (b0 === b1 ? grueso : 0)), Math.max(grueso, Math.abs(b1 - b0)));
    };
    const recorrido = p * this.total;
    let q = 0;
    let fin: [number, number] = this.tramos[0].de;
    for (const t of this.tramos) {
      recta(t.de, t.a, gris, g);
      const k = lim((recorrido - q) / t.largo);
      if (k > 0) {
        fin = [mezcla(t.de[0], t.a[0], k), mezcla(t.de[1], t.a[1], k)];
        recta(t.de, fin, t.tinta, g * 1.7);
      }
      q += t.largo;
    }
    this.punta.style.transform = `translate3d(${fin[0].toFixed(1)}px,${fin[1].toFixed(1)}px,0)`;
    this.punta.style.opacity = suave(p * 8).toFixed(3);
    this.peldanos.forEach((e, i) => e.classList.toggle('pasado', recorrido > this.llegadas[i]));
  }
}
