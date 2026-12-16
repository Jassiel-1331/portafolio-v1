/**
 * Viñetas que se encienden con el scroll, sobre una línea vertical recta.
 * El contenedor necesita `position: relative`, un `<svg class="spark">` y elementos con `data-node`.
 * Cada viñeta es un punto alineado a la izquierda de su texto; el tramo entre dos puntos se traza
 * de arriba abajo mientras se baja la página.
 */
import { gsap, reducedMotion } from './motion';

const NS = 'http://www.w3.org/2000/svg';

interface Options {
  /** Inicio y fin del tramo de scroll que enciende la lista (sintaxis de ScrollTrigger). */
  start: string;
  end: string | (() => string);
  /** Elemento que dispara el scroll; por defecto, el propio contenedor. */
  trigger?: HTMLElement;
  /** Distancia horizontal de la línea al borde izquierdo del contenedor. */
  x?: number;
}

export function bullets(box: HTMLElement, { start, end, trigger = box, x = 8 }: Options): () => void {
  const svg = box.querySelector<SVGSVGElement>(':scope > .spark');
  const nodes = Array.from(box.querySelectorAll<HTMLElement>('[data-node]'));
  if (!svg || !nodes.length) return () => {};

  // Centro vertical de la primera línea de cada viñeta, medido sin transformaciones.
  const yOf = (el: HTMLElement) => {
    let y = 0;
    let n: HTMLElement | null = el;
    while (n && n !== box) {
      y += n.offsetTop;
      n = n.offsetParent as HTMLElement | null;
    }
    const lh = parseFloat(getComputedStyle(el).lineHeight) || 24;
    return y + Math.min(el.offsetHeight, lh) / 2;
  };

  let tl: gsap.core.Timeline | null = null;

  const build = () => {
    tl?.scrollTrigger?.kill();
    tl?.kill();
    svg.replaceChildren();
    svg.setAttribute('viewBox', `0 0 ${box.offsetWidth} ${box.offsetHeight}`);
    const ys = nodes.map(yOf);
    const segs: SVGPathElement[] = [];
    const dots: SVGGElement[] = [];
    ys.forEach((y, i) => {
      if (i > 0) {
        const p = document.createElementNS(NS, 'path');
        p.setAttribute('d', `M${x} ${ys[i - 1] + 7} L${x} ${y - 7}`);
        p.setAttribute('pathLength', '1');
        p.setAttribute('class', 'seg');
        svg.appendChild(p);
        segs.push(p);
      }
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'dot');
      g.setAttribute('transform', `translate(${x} ${y})`);
      g.innerHTML = '<circle class="halo" r="8"/><circle class="core" r="3.5"/>';
      svg.appendChild(g);
      dots.push(g);
    });

    if (reducedMotion()) {
      segs.forEach((s) => (s.style.strokeDashoffset = '0'));
      dots.forEach((d) => d.classList.add('on'));
      return;
    }
    tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger, start, end, scrub: 0.5 } });
    dots.forEach((d, i) => {
      if (i > 0) tl!.fromTo(segs[i - 1], { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1 });
      tl!.fromTo(
        d,
        { opacity: 0.55, scale: 0.75, transformOrigin: '50% 50%' },
        {
          opacity: 1,
          scale: 1,
          duration: 0.4,
          onStart: () => d.classList.add('on'),
          onReverseComplete: () => d.classList.remove('on'),
        },
      );
    });
  };

  build();
  let size = `${box.offsetWidth}x${box.offsetHeight}`;
  const ro = new ResizeObserver(() => {
    const now = `${box.offsetWidth}x${box.offsetHeight}`;
    if (now === size) return;
    size = now;
    build();
  });
  ro.observe(box);

  return () => {
    ro.disconnect();
    tl?.scrollTrigger?.kill();
    tl?.kill();
  };
}
