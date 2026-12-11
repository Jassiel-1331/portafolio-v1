/**
 * Grafo de nodos HTML unidos por curvas SVG. Lo usan el inicio (cualidades) y "Con qué trabajo" (tecnologías).
 * El contenedor lleva `data-edges` con pares [desde, hasta] y nodos `.node[data-id]`; dentro, un `svg.wires`.
 */
import { reducedMotion } from './motion';

const NS = 'http://www.w3.org/2000/svg';

/** Mide el centro de cada nodo (sin transformaciones) y traza las curvas. Devuelve los trazos. */
export function wire(graph: HTMLElement, { pulses = true } = {}) {
  const svg = graph.querySelector<SVGSVGElement>(':scope > .wires')!;
  const edges: Array<[string, string]> = JSON.parse(graph.dataset.edges ?? '[]');
  const w = graph.clientWidth;
  const h = graph.clientHeight;
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  const pt = (id: string) => {
    const n = graph.querySelector<HTMLElement>(`.node[data-id="${id}"]`);
    if (!n || n.offsetParent === null) return null;
    // Posición de maquetación: ignora escalas y desplazamientos animados.
    let x = n.offsetLeft;
    let y = n.offsetTop;
    let p = n.offsetParent as HTMLElement | null;
    while (p && p !== graph) {
      x += p.offsetLeft;
      y += p.offsetTop;
      p = p.offsetParent as HTMLElement | null;
    }
    return { x: x + n.offsetWidth / 2, y: y + n.offsetHeight / 2, w: n.offsetWidth };
  };
  const still = reducedMotion();
  const paths: SVGPathElement[] = [];
  const uid = graph.id || 'g';
  edges.forEach(([from, to], i) => {
    const a = pt(from);
    const b = pt(to);
    if (!a || !b) return;
    const mx = (a.x + b.x) / 2;
    const d = `M${a.x} ${a.y} C${mx} ${a.y} ${mx} ${b.y} ${b.x} ${b.y}`;
    // Si el trazo ya existe solo se actualiza, para no romper las animaciones que lo usan.
    const old = svg.querySelector<SVGPathElement>(`#${uid}-e${i}`);
    if (old) {
      old.setAttribute('d', d);
      paths.push(old);
      return;
    }
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('d', d);
    path.setAttribute('id', `${uid}-e${i}`);
    path.setAttribute('pathLength', '1');
    path.dataset.from = from;
    path.dataset.to = to;
    svg.appendChild(path);
    paths.push(path);
    if (still || !pulses) return;
    // Un pulso recorre cada conexión a su propio ritmo.
    const dot = document.createElementNS(NS, 'circle');
    dot.setAttribute('r', '2.6');
    const move = document.createElementNS(NS, 'animateMotion');
    move.setAttribute('dur', `${2.6 + (i % 4) * 0.7}s`);
    move.setAttribute('begin', `${0.8 + (i % 7) * 0.35}s`);
    move.setAttribute('repeatCount', 'indefinite');
    const mpath = document.createElementNS(NS, 'mpath');
    mpath.setAttribute('href', `#${uid}-e${i}`);
    move.appendChild(mpath);
    dot.appendChild(move);
    svg.appendChild(dot);
  });
  return paths;
}

/** Al pasar por un nodo se encienden sus conexiones y sus vecinos; el resto se atenúa. */
export function hoverLinks(graph: HTMLElement) {
  const nodes = Array.from(graph.querySelectorAll<HTMLElement>('.node'));
  const light = (id: string | null) => {
    graph.classList.toggle('focus', !!id);
    const near = new Set<string>(id ? [id] : []);
    graph.querySelectorAll<SVGPathElement>('.wires path').forEach((p) => {
      const on = !!id && (p.dataset.from === id || p.dataset.to === id);
      p.classList.toggle('hot', on);
      if (on) near.add(p.dataset.from!).add(p.dataset.to!);
    });
    nodes.forEach((n) => n.classList.toggle('hot', near.has(n.dataset.id!)));
  };
  const offs = nodes.map((n) => {
    const on = () => light(n.dataset.id!);
    const off = () => light(null);
    n.addEventListener('pointerenter', on);
    n.addEventListener('pointerleave', off);
    n.addEventListener('focusin', on);
    n.addEventListener('focusout', off);
    return () => {
      n.removeEventListener('pointerenter', on);
      n.removeEventListener('pointerleave', off);
      n.removeEventListener('focusin', on);
      n.removeEventListener('focusout', off);
    };
  });
  return () => offs.forEach((f) => f());
}
