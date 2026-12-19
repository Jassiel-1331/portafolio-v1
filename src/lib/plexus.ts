/**
 * Fondo de red (plexus): grupos densos de triángulos unidos por tramos largos y sueltos,
 * con mucho espacio vacío entre ellos. Se dibuja en un <canvas> y gira levemente en 3D
 * con el scroll, así los nodos cercanos se desplazan más que los lejanos.
 *
 * Solo redibuja al hacer scroll o cambiar el tamaño, y nunca mientras está fuera de pantalla.
 */
import { reducedMotion } from './motion';

type Node3 = { x: number; y: number; z: number; dot: boolean; c: number };
type Edge = { a: number; b: number; w: number; o: number; d: number };

/** PRNG determinista: la red es la misma en cada visita, sin saltos entre recargas. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Red en coordenadas normalizadas (x 0–1 a lo ancho, y 0–1 a lo alto, z −1–1 de profundidad).
 * `fits` dice si un grupo cabe en un punto sin tocar el texto; si el sitio previsto no cabe, el
 * grupo se busca otro hueco libre (hasta `yMax`) y, si no hay ninguno, no se dibuja.
 */
function build(seed: number, aspect: number, fits?: (x: number, y: number, z: number) => boolean, yMax = 0.85) {
  const r = rng(seed);
  const nodes: Node3[] = [];
  const edges: Edge[] = [];
  const key = new Set<string>();
  const link = (a: number, b: number, w: number, o: number) => {
    if (a === b) return;
    const k = a < b ? `${a}-${b}` : `${b}-${a}`;
    if (key.has(k)) return;
    key.add(k);
    edges.push({ a, b, w, o, d: 0 });
  };

  // Centros de los grupos: una franja alta a lo ancho y, a la derecha, más abajo; el centro
  // izquierdo (donde va el titular) queda casi libre.
  const count = aspect > 1.2 ? 7 : 4;
  const centers: { x: number; y: number; z: number }[] = [];
  for (let i = 0; i < count; i++) {
    const x = (i + 0.15 + r() * 0.7) / count;
    // En pantallas estrechas el texto ocupa todo el ancho: la red se queda en la franja de arriba.
    const narrow = aspect < 1;
    const low = !narrow && x > 0.62 && r() < 0.6;
    const y = narrow ? 0.07 + r() * 0.07 : low ? 0.35 + r() * 0.35 : 0.07 + r() * 0.24;
    const z = (r() - 0.5) * 1.4;
    if (!fits || fits(x, y, z)) {
      centers.push({ x, y, z });
      continue;
    }
    // El sitio previsto cae sobre el texto (pasa en tabletas, móviles y ventanas estrechas):
    // se prueba en otros puntos, con su propio generador para no cambiar el resto de la red.
    const alt = rng(seed * 131 + i * 17 + 1);
    for (let k = 0; k < 80; k++) {
      const cx = 0.04 + alt() * 0.92;
      const cy = 0.05 + alt() * (yMax - 0.05);
      const far = centers.every((c) => Math.hypot((c.x - cx) * aspect, c.y - cy) > 0.16);
      if (far && fits(cx, cy, z)) {
        centers.push({ x: cx, y: cy, z });
        break;
      }
    }
  }

  const groups: number[][] = [];
  centers.forEach((c, gi) => {
    const n = 9 + Math.floor(r() * 7);
    const rx = ((0.035 + r() * 0.04) / Math.max(aspect, 1)) * 1.6;
    const ry = (0.06 + r() * 0.07) * Math.min(1, aspect * 1.2);
    const ids: number[] = [];
    for (let j = 0; j < n; j++) {
      // Núcleo apretado y algunos nodos más abiertos: así salen los "nudos" de la referencia.
      const ang = r() * Math.PI * 2;
      const rad = j < n * 0.55 ? Math.pow(r(), 1.4) * 0.5 : 0.5 + r() * 0.8;
      nodes.push({
        x: c.x + Math.cos(ang) * rx * rad * 1.5,
        y: c.y + Math.sin(ang) * ry * rad,
        z: c.z + (r() - 0.5) * 0.35,
        dot: r() < 0.3,
        c: gi,
      });
      ids.push(nodes.length - 1);
    }
    groups.push(ids);
    // Cada nodo se une con sus 4 a 6 vecinos más cercanos del grupo: triángulos densos.
    ids.forEach((a) => {
      const near = ids
        .filter((b) => b !== a)
        .sort((p, q) => dist(nodes[a], nodes[p], aspect) - dist(nodes[a], nodes[q], aspect))
        .slice(0, 4 + Math.floor(r() * 3));
      near.forEach((b) => link(a, b, 0.55 + r() * 0.6, 0.45 + r() * 0.5));
    });
  });

  // Tramos largos entre grupos vecinos (como una cadena) y algunos extra que cruzan.
  for (let g = 0; g < groups.length - 1; g++) {
    const [a, b] = closest(groups[g], groups[g + 1], nodes, aspect);
    link(a, b, 0.6 + r() * 0.4, 0.5 + r() * 0.3);
    if (r() < 0.7) {
      const a2 = groups[g][Math.floor(r() * groups[g].length)];
      const b2 = groups[g + 1][Math.floor(r() * groups[g + 1].length)];
      link(a2, b2, 0.45, 0.22 + r() * 0.2);
    }
  }

  // Ramas sueltas que salen de los grupos hacia el borde, con un nodo en la punta.
  groups.forEach((ids) => {
    const tips = 1 + Math.floor(r() * 2);
    for (let t = 0; t < tips; t++) {
      const from = ids[Math.floor(r() * ids.length)];
      const f = nodes[from];
      const ang = r() * Math.PI * 2;
      const len = 0.12 + r() * 0.16;
      nodes.push({
        x: f.x + (Math.cos(ang) * len) / Math.max(aspect, 1) * 1.4,
        y: f.y + Math.sin(ang) * len * Math.min(1, aspect * 1.2),
        z: f.z + (r() - 0.5) * 0.6,
        dot: r() < 0.6,
        c: f.c,
      });
      link(from, nodes.length - 1, 0.5, 0.3 + r() * 0.3);
    }
  });

  // Retraso de aparición: la red se dibuja de izquierda a derecha.
  edges.forEach((e) => (e.d = Math.min(nodes[e.a].x, nodes[e.b].x) * 0.7 + r() * 0.12));
  return { nodes, edges };
}

function dist(p: Node3, q: Node3, aspect: number) {
  return Math.hypot((p.x - q.x) * aspect, p.y - q.y);
}
function closest(A: number[], B: number[], nodes: Node3[], aspect: number): [number, number] {
  let best: [number, number] = [A[0], B[0]];
  let min = Infinity;
  A.forEach((a) =>
    B.forEach((b) => {
      const d = dist(nodes[a], nodes[b], aspect);
      if (d < min) [min, best] = [d, [a, b]];
    }),
  );
  return best;
}

const ease = (t: number) => 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 3);

/**
 * Monta la red en un canvas. `scroller` es el bloque cuyo paso por la pantalla mueve la red
 * (por defecto, el padre del canvas). Devuelve la función de limpieza.
 */
export function plexus(
  canvas: HTMLCanvasElement,
  opts: { seed?: number; scroller?: HTMLElement; clear?: string; avoid?: string } = {},
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  const host = opts.scroller ?? canvas.parentElement!;
  const still = reducedMotion();
  const ink = getComputedStyle(canvas).getPropertyValue('--plexus-ink').trim() || '236 235 230';
  const tint = getComputedStyle(canvas).getPropertyValue('--plexus-tint').trim() || '143 211 255';

  let w = 0;
  let h = 0;
  let dpr = 1;
  let net = build(opts.seed ?? 7, 1.6);
  let born = still ? -Infinity : 0;
  let raf = 0;
  let visible = false;

  const resize = () => {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = box.width;
    h = box.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    rebuild();
    queue();
  };

  /** Posición en pantalla de un punto para un avance de scroll p (giro leve en 3D). */
  function place(n: { x: number; y: number; z: number }, p: number) {
    return project(p, [n as Node3])[0];
  }
  /** Posición en pantalla de cada nodo para un avance de scroll p (giro leve en 3D). */
  function project(p: number, nodes: Node3[] = net.nodes) {
    const ay = -0.16 + p * 0.16; // giro horizontal
    const ax = 0.05 + p * 0.08; // inclinación
    const lift = p * h * 0.04; // la red sube un poco más despacio que el contenido
    const cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
    const depth = w * 0.45;
    const f = w * 1.3;
    return nodes.map((n) => {
      const X = (n.x - 0.5) * w;
      const Y = (n.y - 0.5) * h;
      const Z = n.z * depth;
      const x1 = X * cy + Z * sy;
      const z1 = -X * sy + Z * cy;
      const y1 = Y * cx - z1 * sx;
      const z2 = Y * sx + z1 * cx;
      const s = f / (f + z2);
      // Profundidad 0 (lejos) – 1 (cerca): los cercanos se ven más nítidos.
      const near = Math.min(Math.max(0.5 - z2 / (depth * 2), 0), 1);
      return { x: w / 2 + x1 * s, y: h / 2 + y1 * s - lift, s, near, n };
    });
  }

  const draw = (now: number) => {
    raf = 0;
    if (!w) return;
    if (born === 0) born = now;
    const t = still ? 1 : (now - born) / 1700;

    // Avance del bloque por la pantalla: 0 al entrar arriba, 1 cuando sale por arriba.
    const box = host.getBoundingClientRect();
    const p = still ? 0 : Math.min(Math.max(-box.top / Math.max(box.height, 1), -0.6), 1);
    const pts = project(p);
    // Cajas de texto de este cuadro: las de la sección y la cabecera fija.
    const zs = containers.length && bar ? zones.concat(boxesOf([bar])) : zones;
    const fade = (d: number) => Math.min(Math.max((d - 6) / 18, 0), 1);

    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = 'round';
    for (const e of net.edges) {
      const k = ease((t - e.d) / 0.55);
      if (k <= 0) continue;
      const A = pts[e.a];
      const B = pts[e.b];
      const near = (A.near + B.near) / 2;
      const away = zs.length ? fade(segDist(A.x, A.y, B.x, B.y, zs)) : 1;
      if (away <= 0) continue;
      const alpha = e.o * (0.35 + near * 0.65) * 0.7 * away;
      ctx.strokeStyle = `rgb(${ink} / ${alpha.toFixed(3)})`;
      ctx.lineWidth = e.w * (0.65 + near * 0.55);
      ctx.beginPath();
      ctx.moveTo(A.x, A.y);
      ctx.lineTo(A.x + (B.x - A.x) * k, A.y + (B.y - A.y) * k);
      ctx.stroke();
    }
    for (const P of pts) {
      if (!P.n.dot) continue;
      const k = ease((t - P.n.x * 0.7) / 0.6);
      if (k <= 0) continue;
      const away = zs.length ? fade(pointDist(P.x, P.y, zs)) : 1;
      if (away <= 0) continue;
      const r = (1.1 + P.near * 1.2) * k;
      ctx.fillStyle = `rgb(${P.near > 0.62 ? tint : ink} / ${((0.45 + P.near * 0.5) * away).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(P.x, P.y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    // Mientras se dibuja la entrada, sigue pidiendo cuadros; después solo con el scroll.
    if (t < 1.6 && visible) queue();
  };

  /**
   * La red no pasa nunca por detrás del texto: al crearla se quitan los nodos y las líneas que
   * caen sobre una línea de texto (con margen), y mientras se mueve con el scroll se ocultan las
   * pocas que se acercan.
   */
  type Box = { l: number; t: number; r: number; b: number };
  const scope = canvas.closest('section') ?? host;
  const containers = opts.clear ? [...scope.querySelectorAll<HTMLElement>(opts.clear)] : [];
  const avoid = opts.avoid ? [...scope.querySelectorAll<HTMLElement>(opts.avoid)] : [];
  const bar = document.querySelector<HTMLElement>('#cabecera .bar');
  const range = document.createRange();
  const MARGIN = 30;
  let zones: Box[] = [];

  function boxesOf(els: HTMLElement[], whole = false): Box[] {
    const c = canvas.getBoundingClientRect();
    const out: Box[] = [];
    for (const el of els) {
      if (whole) {
        const r = el.getBoundingClientRect();
        if (r.width && r.height) out.push({ l: r.left - c.left, t: r.top - c.top, r: r.right - c.left, b: r.bottom - c.top });
        continue;
      }
      range.selectNodeContents(el);
      for (const r of range.getClientRects()) {
        if (r.width < 2 || r.height < 2) continue;
        out.push({ l: r.left - c.left, t: r.top - c.top, r: r.right - c.left, b: r.bottom - c.top });
      }
    }
    return out;
  }
  function pointDist(x: number, y: number, zs: Box[]) {
    let m = Infinity;
    for (const z of zs) {
      const dx = Math.max(z.l - x, 0, x - z.r);
      const dy = Math.max(z.t - y, 0, y - z.b);
      m = Math.min(m, Math.hypot(dx, dy));
      if (m === 0) break;
    }
    return m;
  }
  function segDist(ax: number, ay: number, bx: number, by: number, zs: Box[]) {
    const n = Math.max(2, Math.ceil(Math.hypot(bx - ax, by - ay) / 12));
    let m = Infinity;
    for (let i = 0; i <= n && m > 0; i++) m = Math.min(m, pointDist(ax + ((bx - ax) * i) / n, ay + ((by - ay) * i) / n, zs));
    return m;
  }

  /** Red nueva, sin lo que cae sobre el texto en la posición de reposo. */
  function rebuild() {
    if (!containers.length) {
      net = build(opts.seed ?? 7, w / h);
      return;
    }
    zones = boxesOf(containers);
    // Para ubicar los grupos cuentan también los textos de la cabecera (con la página arriba del
    // todo) y los bloques que se evitan enteros, como la tarjeta del inicio.
    const solid = boxesOf(avoid, true);
    if (bar && canvas.getBoundingClientRect().top + scrollY < 1) {
      const top = scrollY;
      solid.push(...boxesOf([bar]).map((z) => ({ ...z, t: z.t - top, b: z.b - top })));
    }
    const all = zones.concat(solid);
    const room = Math.min(Math.max(Math.min(w, h) * 0.08, 44), 90);
    const fits = (x: number, y: number, z: number) => {
      const P = place({ x, y, z }, 0);
      return P.x > 12 && P.x < w - 12 && pointDist(P.x, P.y, all) >= room;
    };
    // Con la máscara de móvil la red solo se ve en la parte alta del bloque.
    net = build(opts.seed ?? 7, w / h, fits, w <= 720 ? 0.36 : 0.85);
    const pts = project(0);
    const dead = pts.map((P) => pointDist(P.x, P.y, zones) < MARGIN);
    net.edges = net.edges.filter((e) => {
      if (dead[e.a] || dead[e.b]) return false;
      const A = pts[e.a];
      const B = pts[e.b];
      return segDist(A.x, A.y, B.x, B.y, zones) >= MARGIN;
    });
    // Los restos sueltos (una o dos líneas que quedaron solas tras el recorte) se quitan.
    const root = net.nodes.map((_, i) => i);
    const find = (i: number): number => (root[i] === i ? i : (root[i] = find(root[i])));
    net.edges.forEach((e) => (root[find(e.a)] = find(e.b)));
    const size = new Map<number, number>();
    net.edges.forEach((e) => size.set(find(e.a), (size.get(find(e.a)) ?? 0) + 1));
    net.edges = net.edges.filter((e) => (size.get(find(e.a)) ?? 0) >= 4);
    const used = new Set(net.edges.flatMap((e) => [e.a, e.b]));
    net.nodes.forEach((n, i) => {
      if (dead[i] || !used.has(i)) n.dot = false;
    });
  }

  function queue() {
    if (!raf && visible) raf = requestAnimationFrame(draw);
  }

  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) queue();
  });
  io.observe(canvas);
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  window.addEventListener('scroll', queue, { passive: true });
  resize();
  // El texto se mueve un poco en su entrada y puede cambiar al cargar la fuente: se vuelve a
  // calcular la red con las cajas definitivas.
  const settle = window.setTimeout(() => (rebuild(), queue()), 1300);
  document.fonts?.ready.then(() => (rebuild(), queue()));

  return () => {
    clearTimeout(settle);
    cancelAnimationFrame(raf);
    io.disconnect();
    ro.disconnect();
    window.removeEventListener('scroll', queue);
  };
}
