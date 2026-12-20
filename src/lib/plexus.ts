/**
 * Fondo de red (plexus): una sola malla de triángulos, con los nodos repartidos de forma pareja
 * (muestreo de Poisson) y unidos por triangulación de Delaunay. La malla es más intensa en un
 * punto de anclaje (por defecto, arriba a la derecha) y se apaga de forma continua hacia el lado
 * contrario y alrededor del texto, sin cortes: se ve como una pieza entera, no como grupos sueltos.
 *
 * Movimiento, siempre leve: la malla aparece desde el anclaje, los nodos respiran unos píxeles,
 * de vez en cuando una señal recorre unos tramos (como datos que viajan por la red) y con el
 * scroll la malla sube un poco más despacio que el contenido.
 *
 * Solo anima mientras se ve. Con movimiento reducido se dibuja una vez, quieta y sin señales.
 */
import Delaunator from 'delaunator';
import { reducedMotion } from './motion';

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

const clamp = (v: number, a = 0, b = 1) => Math.min(Math.max(v, a), b);
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const ease = (t: number) => 1 - Math.pow(1 - clamp(t), 3);

/** Puntos repartidos sin amontonarse (Bridson): ninguno a menos de `r` de otro. */
function poisson(x0: number, y0: number, x1: number, y1: number, r: number, rand: () => number) {
  const cell = r / Math.SQRT2;
  const cols = Math.ceil((x1 - x0) / cell);
  const rows = Math.ceil((y1 - y0) / cell);
  const grid = new Int32Array(cols * rows).fill(-1);
  const pts: Array<[number, number]> = [];
  const active: number[] = [];
  const put = (x: number, y: number) => {
    pts.push([x, y]);
    active.push(pts.length - 1);
    grid[Math.floor((y - y0) / cell) * cols + Math.floor((x - x0) / cell)] = pts.length - 1;
  };
  const free = (x: number, y: number) => {
    if (x < x0 || x >= x1 || y < y0 || y >= y1) return false;
    const cx = Math.floor((x - x0) / cell);
    const cy = Math.floor((y - y0) / cell);
    for (let j = Math.max(cy - 2, 0); j <= Math.min(cy + 2, rows - 1); j++)
      for (let i = Math.max(cx - 2, 0); i <= Math.min(cx + 2, cols - 1); i++) {
        const k = grid[j * cols + i];
        if (k >= 0 && Math.hypot(pts[k][0] - x, pts[k][1] - y) < r) return false;
      }
    return true;
  };
  put(x0 + (x1 - x0) * rand(), y0 + (y1 - y0) * rand());
  while (active.length) {
    const ai = Math.floor(rand() * active.length);
    const [px, py] = pts[active[ai]];
    let found = false;
    for (let k = 0; k < 24; k++) {
      const ang = rand() * Math.PI * 2;
      const rad = r * (1 + rand());
      const x = px + Math.cos(ang) * rad;
      const y = py + Math.sin(ang) * rad;
      if (free(x, y)) {
        put(x, y);
        found = true;
        break;
      }
    }
    if (!found) active.splice(ai, 1);
  }
  return pts;
}

type Box = { l: number; t: number; r: number; b: number };
type Node = { hid: boolean; x: number; y: number; ph: number; amp: number; sp: number; dot: boolean; big: boolean; w: number; d: number };
type Pulse = { path: number[]; born: number; speed: number };

export type PlexusOptions = {
  seed?: number;
  /** Bloque cuyo paso por la pantalla mueve la red (por defecto, el padre del canvas). */
  scroller?: HTMLElement;
  /** Selector de los bloques de texto alrededor de los que la red se apaga. */
  clear?: string;
  /** Selector de bloques (tarjetas, capturas) que la red rodea enteros. */
  avoid?: string;
  /** Punto donde la red es más intensa, en fracciones del ancho y del alto ("0.8,0.35"). */
  anchor?: string;
};

/** Monta la red en un canvas. Devuelve la función de limpieza. */
export function plexus(canvas: HTMLCanvasElement, opts: PlexusOptions = {}) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  const host = opts.scroller ?? canvas.parentElement!;
  const still = reducedMotion();
  const css = getComputedStyle(canvas);
  const ink = css.getPropertyValue('--plexus-ink').trim() || '236 235 230';
  const tint = css.getPropertyValue('--plexus-tint').trim() || '143 211 255';
  const [ax, ay] = (opts.anchor ?? '0.8,0.35').split(',').map(Number);
  const seed = opts.seed ?? 7;

  const scope = canvas.closest('section') ?? host;
  const texts = opts.clear ? [...scope.querySelectorAll<HTMLElement>(opts.clear)] : [];
  const blocks = opts.avoid ? [...scope.querySelectorAll<HTMLElement>(opts.avoid)] : [];
  const bar = document.querySelector<HTMLElement>('#cabecera .bar');
  const range = document.createRange();

  let w = 0;
  let h = 0;
  let dpr = 1;
  let nodes: Node[] = [];
  let edges: Array<[number, number]> = [];
  let near: number[][] = [];
  let zones: Box[] = [];
  let pulses: Pulse[] = [];
  let nextPulse = 0;
  let born = 0;
  let raf = 0;
  let visible = false;
  let rand = rng(seed);

  /** Cajas de las líneas de texto (o de los bloques enteros) relativas al canvas. */
  function boxesOf(els: HTMLElement[], whole = false, pad = 0): Box[] {
    const c = canvas.getBoundingClientRect();
    const out: Box[] = [];
    const add = (r: DOMRect) => {
      if (r.width < 2 || r.height < 2) return;
      out.push({ l: r.left - c.left - pad, t: r.top - c.top - pad, r: r.right - c.left + pad, b: r.bottom - c.top + pad });
    };
    for (const el of els) {
      if (whole) add(el.getBoundingClientRect());
      else {
        range.selectNodeContents(el);
        for (const r of range.getClientRects()) add(r);
      }
    }
    return out;
  }
  function distTo(x: number, y: number, zs: Box[]) {
    let m = Infinity;
    for (const z of zs) {
      const dx = Math.max(z.l - x, 0, x - z.r);
      const dy = Math.max(z.t - y, 0, y - z.b);
      const d = Math.hypot(dx, dy);
      if (d < m) m = d;
      if (m === 0) break;
    }
    return m;
  }

  /**
   * Intensidad de la malla en un punto. La malla ocupa una franja alrededor del anclaje: en
   * pantallas anchas es una columna (el lado de la tarjeta o la captura) que se apaga hacia el
   * texto; en pantallas estrechas, la esquina de arriba a la derecha.
   */
  function shape(x: number, y: number) {
    if (w < 720) return 1 - smooth(0.35, 1.1, Math.hypot((w - x) / w, y / (w * 1.6)));
    const across = Math.abs(x / w - ax);
    const along = Math.abs(y / h - ay);
    return (1 - smooth(0.12, 0.42, across)) * (1 - smooth(0.3, 0.62, along));
  }
  const clearance = (x: number, y: number, zs: Box[]) =>
    zs.length ? smooth(10, w < 720 ? 36 : 64, distTo(x, y, zs)) : 1;

  /** Malla nueva para el tamaño actual. */
  function rebuild() {
    rand = rng(seed);
    zones = boxesOf(texts, false, 6);
    // Con el bloque arriba del todo, los textos de la cabecera fija también cuentan al armar la
    // malla (así no queda una parte que luego se apaga detrás de ellos).
    const lifted = bar && canvas.getBoundingClientRect().top + scrollY < 1;
    const solid = lifted ? zones.concat(boxesOf([bar!], false, 8).map((z) => ({ ...z, t: z.t - scrollY, b: z.b - scrollY }))) : zones;
    // Las tarjetas y capturas son opacas: la malla pasa por detrás y asoma por sus bordes.
    const under = boxesOf(blocks, true, -4);
    const gap = clamp(Math.min(w, h) * 0.075, 40, 74);
    // Se siembra un poco fuera del canvas para que la malla no tenga borde visible.
    const pts = poisson(-gap, -gap, w + gap, h + gap, gap, rand);
    const tri = new Delaunator(pts.flat());
    nodes = pts.map(([x, y]) => {
      const wgt = shape(x, y) * clearance(x, y, solid);
      return {
        hid: distTo(x, y, under) === 0,
        x,
        y,
        ph: rand() * Math.PI * 2,
        amp: 2 + rand() * 3.5,
        sp: 0.25 + rand() * 0.35,
        dot: rand() < 0.5,
        big: rand() < 0.08,
        w: wgt,
        // Aparece desde el anclaje hacia fuera.
        d: Math.hypot(x / w - ax, y / h - ay) * 0.9 + rand() * 0.12,
      };
    });
    const seen = new Set<number>();
    edges = [];
    near = nodes.map(() => []);
    for (let i = 0; i < tri.triangles.length; i++) {
      const a = tri.triangles[i];
      const b = tri.triangles[i % 3 === 2 ? i - 2 : i + 1];
      const k = a < b ? a * 100000 + b : b * 100000 + a;
      if (seen.has(k)) continue;
      seen.add(k);
      // Los tramos muy largos del borde de la triangulación no son parte de la malla.
      if (Math.hypot(pts[a][0] - pts[b][0], pts[a][1] - pts[b][1]) > gap * 2.1) continue;
      // Ni los que no se verían.
      if (Math.min(nodes[a].w, nodes[b].w) < 0.015) continue;
      edges.push([a, b]);
    }
    // Sin restos sueltos: los trozos que el texto deja aislados (unas pocas líneas) se quitan,
    // para que la malla se lea siempre como una sola pieza.
    const root = nodes.map((_, i) => i);
    const find = (i: number): number => (root[i] === i ? i : (root[i] = find(root[i])));
    const inside = (n: Node) => n.x >= 0 && n.x <= w && n.y >= 0 && n.y <= h;
    const strong = ([a, b]: [number, number]) =>
      Math.min(nodes[a].w, nodes[b].w) > 0.12 && inside(nodes[a]) && inside(nodes[b]);
    edges.filter(strong).forEach(([a, b]) => (root[find(a)] = find(b)));
    const size = new Map<number, number>();
    edges.filter(strong).forEach(([a]) => size.set(find(a), (size.get(find(a)) ?? 0) + 1));
    const big = (i: number) => (size.get(find(i)) ?? 0) >= 14;
    edges = edges.filter(([a, b]) => big(a) || big(b));
    nodes.forEach((n, i) => {
      if (!big(i)) {
        n.w = Math.min(n.w, 0.1);
        n.dot = false;
      }
    });
    edges.forEach(([a, b]) => {
      near[a].push(b);
      near[b].push(a);
    });
    pulses = [];
  }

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

  /** Una señal que nace en un nodo intenso y avanza unos tramos sin volver atrás. */
  function spawn(now: number) {
    const strong = nodes.map((n, i) => (n.w > 0.5 && !n.hid && near[i].length ? i : -1)).filter((i) => i >= 0);
    if (!strong.length) return;
    const path = [strong[Math.floor(rand() * strong.length)]];
    const hops = 4 + Math.floor(rand() * 4);
    let dir = rand() * Math.PI * 2;
    for (let k = 0; k < hops; k++) {
      const cur = nodes[path[path.length - 1]];
      // Sigue más o menos la misma dirección, por nodos que se ven.
      const opts2 = near[path[path.length - 1]]
        .filter((j) => !path.includes(j) && !nodes[j].hid && nodes[j].w > 0.25)
        .map((j) => {
          const a = Math.atan2(nodes[j].y - cur.y, nodes[j].x - cur.x);
          return { j, a, score: Math.cos(a - dir) + rand() * 0.6 };
        })
        .sort((p, q) => q.score - p.score);
      if (!opts2.length) break;
      path.push(opts2[0].j);
      dir = opts2[0].a;
    }
    if (path.length > 2) pulses.push({ path, born: now, speed: 150 + rand() * 60 });
  }

  const draw = (now: number) => {
    raf = 0;
    if (!w) return;
    if (!born) born = now;
    const t = still ? 10 : (now - born) / 1000;

    // Avance del bloque por la pantalla: la malla sube un poco más despacio que el contenido.
    const box = host.getBoundingClientRect();
    const p = still ? 0 : clamp(-box.top / Math.max(box.height, 1), -0.6, 1);
    const lift = p * h * 0.06;
    // La cabecera fija también cuenta como texto mientras está encima del bloque.
    const head = bar ? boxesOf([bar], false, 8) : [];

    const P = nodes.map((n) => {
      const x = n.x + (still ? 0 : Math.sin(t * n.sp + n.ph) * n.amp);
      const y = n.y - lift + (still ? 0 : Math.cos(t * n.sp * 0.8 + n.ph) * n.amp);
      const show = still ? 1 : ease((t - n.d * 1.4) / 0.9);
      const top = head.length ? clearance(x, y, head) : 1;
      return { x, y, a: n.w * show * top };
    });

    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = 'round';
    ctx.lineWidth = 0.8;
    for (const [a, b] of edges) {
      const A = P[a];
      const B = P[b];
      // El punto medio también se mira: ningún tramo cruza por encima del texto.
      const mid = clearance((A.x + B.x) / 2, (A.y + B.y) / 2, zones);
      const al = Math.min(A.a, B.a, mid) * 0.42;
      if (al < 0.01) continue;
      ctx.strokeStyle = `rgb(${ink} / ${al.toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(A.x, A.y);
      ctx.lineTo(B.x, B.y);
      ctx.stroke();
    }

    // Señales: un trazo corto con el color de acento que recorre la ruta y deja estela.
    const lit = new Map<number, number>();
    if (!still) {
      if (t > 1.6 && now > nextPulse && pulses.length < 2) {
        spawn(now);
        nextPulse = now + 1600 + rand() * 2200;
      }
      ctx.lineWidth = 1.3;
      pulses = pulses.filter((pl) => {
        const run = ((now - pl.born) / 1000) * pl.speed;
        let acc = 0;
        let alive = false;
        for (let k = 0; k < pl.path.length - 1; k++) {
          const A = P[pl.path[k]];
          const B = P[pl.path[k + 1]];
          const len = Math.hypot(B.x - A.x, B.y - A.y);
          const head2 = clamp((run - acc) / len);
          const tail = clamp((run - acc - 90) / len);
          acc += len;
          if (head2 <= 0) {
            alive = true;
            break;
          }
          if (tail >= 1) {
            lit.set(pl.path[k], Math.max(lit.get(pl.path[k]) ?? 0, 0));
            continue;
          }
          alive = true;
          const al = Math.min(A.a, B.a) * 0.9;
          const g = ctx.createLinearGradient(
            A.x + (B.x - A.x) * tail,
            A.y + (B.y - A.y) * tail,
            A.x + (B.x - A.x) * head2,
            A.y + (B.y - A.y) * head2,
          );
          g.addColorStop(0, `rgb(${tint} / 0)`);
          g.addColorStop(1, `rgb(${tint} / ${al.toFixed(3)})`);
          ctx.strokeStyle = g;
          ctx.beginPath();
          ctx.moveTo(A.x + (B.x - A.x) * tail, A.y + (B.y - A.y) * tail);
          ctx.lineTo(A.x + (B.x - A.x) * head2, A.y + (B.y - A.y) * head2);
          ctx.stroke();
          if (head2 >= 1) lit.set(pl.path[k + 1], Math.max(lit.get(pl.path[k + 1]) ?? 0, 1 - tail));
        }
        return alive;
      });
    }

    for (let i = 0; i < P.length; i++) {
      const n = nodes[i];
      const glow = lit.get(i) ?? 0;
      if (!n.dot && !glow) continue;
      const al = P[i].a;
      if (al < 0.02) continue;
      const r = (n.big ? 1.9 : 1.2) + glow * 0.8;
      ctx.fillStyle = glow ? `rgb(${tint} / ${(al * (0.5 + glow * 0.5)).toFixed(3)})` : `rgb(${ink} / ${(al * 0.75).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(P[i].x, P[i].y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!still && visible) queue();
  };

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
  if (still) window.addEventListener('scroll', queue, { passive: true });
  resize();
  // El texto se mueve un poco en su entrada y puede cambiar al cargar la fuente: se vuelve a
  // calcular la malla con las cajas definitivas.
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
