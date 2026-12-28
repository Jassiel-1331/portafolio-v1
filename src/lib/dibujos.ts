/**
 * Dibujos de los marcos: la presentación y cada proyecto se cuentan con cajas de línea.
 * Las medidas van en celdas; un módulo de la página tiene 6.
 */
import { azar, mezcla, suave } from './trazo';

export interface Pincel {
  /** Contorno completo. */
  caja(x: number, y: number, w: number, h: number, tinta: string, alfa: number): void;
  /** Contorno recorrido hasta `k` (0 a 1). */
  traza(x: number, y: number, w: number, h: number, tinta: string, k: number, alfa?: number): void;
  /** Recta horizontal o vertical. */
  linea(x: number, y: number, x1: number, y1: number, tinta: string, alfa: number): void;
}

export interface Escena {
  /** Tamaño del marco, en celdas. */
  W: number;
  H: number;
  /** Segundos desde que el marco terminó de trazarse. */
  t: number;
  tinta: { propia: string; clara: string; media: string; baja: string };
  /** Movimiento reducido: se pinta un solo cuadro que ya lo cuenta todo. */
  quieto: boolean;
}

type Dibujo = (d: Pincel, e: Escena) => void;
type Punto = [number, number];

/** Etapa que muestra la presentación; la leen los rótulos de debajo del marco. */
export const portada = { etapa: 0 };

/** Datos sueltos que pasan a ser modelo, después servicios y, al final, un sistema en producción. */
const desarrollo: Dibujo = (() => {
  const r = azar(11);
  const n = 18;
  const LADO = 3.2;
  const bloque = (a: number, b: number, columnas: number, filas: number) =>
    Array.from({ length: columnas * filas }, (_, i): Punto => [a + (i % columnas) * 4, b + Math.floor(i / columnas) * 4]);

  const usados = new Set<string>();
  const datos = Array.from({ length: n }, (): Punto => {
    let x: number, y: number;
    do {
      x = 1.4 + Math.floor(r() * 7) * 4;
      y = 1.4 + Math.floor(r() * 7) * 4;
    } while (usados.has(`${x},${y}`));
    usados.add(`${x},${y}`);
    return [x, y];
  });
  const tablas: Punto[] = [[1.4, 3.4], [17.4, 7.4], [9.4, 19.4]];
  const servicios: Punto[] = [[1.4, 2.4], [17.4, 2.4], [1.4, 13.4], [17.4, 13.4], [1.4, 24.4], [17.4, 24.4]];
  const pantalla = ['#######', '#......', '#.....#', '#...#.#', '#.#.#.#', '#......'].flatMap((fila, y) =>
    [...fila].flatMap((c, x): Punto[] => (c === '#' ? [[1.4 + x * 4, 3.4 + y * 4]] : [])),
  );
  const etapas = [
    datos,
    tablas.flatMap(([a, b]) => bloque(a, b, 3, 2)),
    servicios.flatMap(([a, b]) => bloque(a, b, 3, 1)),
    Array.from({ length: n }, (_, i) => pantalla[i % pantalla.length]),
  ];
  const orden = datos.map(() => r());
  const grupos = [
    [],
    [[0.5, 2.5, 13, 9], [16.5, 6.5, 13, 9], [8.5, 18.5, 13, 9]],
    servicios.map(([a, b]) => [a - 0.9, b - 0.9, 13, 5]),
    [[0.5, 2.5, 29, 25]],
  ];
  const hilos = [
    [],
    [[13.5, 9, 16.5, 9], [23, 15.5, 23, 23], [23, 23, 21.5, 23]],
    [[13.5, 4, 16.5, 4], [13.5, 15, 16.5, 15], [13.5, 26, 16.5, 26], [7, 6.5, 7, 12.5], [23, 6.5, 23, 12.5], [7, 17.5, 7, 23.5], [23, 17.5, 23, 23.5]],
    [],
  ];
  const DURA = 5.6;

  return (d, { W, H, t, tinta, quieto }) => {
    const ox = (W - 30) / 2;
    const oy = (H - 30) / 2;
    const e = quieto ? 3 : Math.floor(t / DURA) % 4;
    const s = quieto ? 5 : t % DURA;
    const sale = quieto ? 1 : 1 - suave((s - DURA + 0.5) / 0.5);
    const a = etapas[(e + 3) % 4];
    const b = etapas[e];
    for (let i = 0; i < n; i++) {
      const p = t < DURA && e === 0 ? 1 : suave((s / 2.3) * 1.5 - orden[i] * 0.5);
      d.caja(ox + mezcla(a[i][0], b[i][0], p), oy + mezcla(a[i][1], b[i][1], p), LADO, LADO, tinta.media, 0.75);
    }
    for (const [x, y, x1, y1] of hilos[e]) d.linea(ox + x, oy + y, ox + x1, oy + y1, tinta.propia, suave((s - 2.9) * 1.8) * sale);
    grupos[e].forEach(([x, y, w, h], i) => d.traza(ox + x, oy + y, w, h, tinta.propia, suave((s - 1.9 - i * 0.12) / 1.5), sale));
    portada.etapa = e;
  };
})();

/** Bodega: el escáner recorre los estantes y registra cada caja. */
const erp: Dibujo = (() => {
  const r = azar(8);
  const cajas: Array<[x: number, estante: number, w: number, h: number]> = [];
  for (let e = 0; e < 3; e++) {
    for (let x = 1 + r() * 3; x < 40; ) {
      const w = 3 + Math.floor(r() * 3);
      const h = 3 + Math.floor(r() * 3) * 0.9;
      if (x + w > 41) break;
      if (r() > 0.22) cajas.push([x, e, w, h]);
      x += w + 1;
    }
  }
  return (d, { W, H, t, tinta, quieto }) => {
    const alto = (H - 2) / 3;
    const recorrido = W + 14;
    const ciclo = quieto ? 26 : (t * 5) % (2 * recorrido);
    const vuelta = ciclo > recorrido;
    const s = vuelta ? ciclo - recorrido : ciclo;
    for (let e = 1; e <= 3; e++) d.linea(1.5, 0.6 + alto * e, W - 1.5, 0.6 + alto * e, tinta.baja, 0.8);
    for (const [x, e, w, h] of cajas) {
      const x1 = (x / 42) * W;
      const w1 = (w / 42) * W - 0.35;
      const y1 = 0.3 + alto * (e + 1) - h;
      const k = suave((s - x1 - w1 / 2) / 5);
      d.caja(x1, y1, w1, h, tinta.baja, 1);
      d.traza(x1, y1, w1, h, tinta.propia, vuelta ? 1 - k : k);
    }
    if (!quieto && s < W) d.linea(s, 0, s, H, tinta.clara, 0.7);
  };
})();

/** Mapa de servicios: la luz viaja por las conexiones y rodea cada servicio al llegar. */
const runescope: Dibujo = (() => {
  const nodos: Punto[] = [[3, 9.5], [14, 9.5], [25, 3], [25, 16], [36, 9.5]];
  const llegada = [0, 1, 2, 2, 3];
  const vias = [[0, 1, 0], [1, 2, 1], [1, 3, 1], [2, 4, 2], [3, 4, 2]];
  const DURA = 5;
  return (d, { W, H, t, tinta, quieto }) => {
    const ex = W / 44;
    const ey = H / 24;
    const s = quieto ? 9 : t % DURA;
    for (const [a, b, paso] of vias) {
      const x0 = (nodos[a][0] + 5) * ex;
      const y0 = (nodos[a][1] + 2.5) * ey;
      const x1 = nodos[b][0] * ex;
      const y1 = (nodos[b][1] + 2.5) * ey;
      const medio = (x0 + x1) / 2;
      const ruta: Punto[] = [[x0, y0], [medio, y0], [medio, y1], [x1, y1]];
      const largos = ruta.slice(1).map((p, i) => Math.abs(p[0] - ruta[i][0]) + Math.abs(p[1] - ruta[i][1]));
      const total = largos[0] + largos[1] + largos[2];
      const parte = (de: number, hasta: number, color: string, alfa: number) => {
        let q = 0;
        for (let i = 0; i < 3; i++) {
          const u = Math.min(1, Math.max(0, (de - q) / largos[i]));
          const v = Math.min(1, Math.max(0, (hasta - q) / largos[i]));
          const [p0, p1] = [ruta[i], ruta[i + 1]];
          if (largos[i] && v > u) d.linea(mezcla(p0[0], p1[0], u), mezcla(p0[1], p1[1], u), mezcla(p0[0], p1[0], v), mezcla(p0[1], p1[1], v), color, alfa);
          q += largos[i];
        }
      };
      parte(0, total, tinta.baja, 0.9);
      const k = ((s - 0.5 - paso * 1.15) / 0.75) * (total + 5);
      for (let j = 0; j < 6; j++) parte(Math.max(0, k - 5 + j * 0.85), Math.min(total, k - 5 + (j + 1) * 0.85), tinta.propia, (j + 1) / 6);
    }
    nodos.forEach(([nx, ny], i) => {
      const k = suave((s - 0.05 - llegada[i] * 1.15) / 0.6);
      const alfa = quieto ? 1 : 1 - suave((s - DURA + 0.5) / 0.5);
      const [x, y, w, h] = [nx * ex, ny * ey, 5 * ex, 5 * ey];
      const activo = k > 0.9;
      d.caja(x, y, w, h, tinta.baja, 1);
      d.caja(x + w / 2 - 1, y + h / 2 - 1, 2, 2, activo ? tinta.propia : tinta.baja, activo ? alfa : 1);
      d.traza(x, y, w, h, tinta.propia, k, alfa);
    });
  };
})();

/** Partida doble: el debe y el haber siempre terminan iguales. */
const fincore: Dibujo = (() => {
  const montos = [12, 8, 11, 9];
  const partes = [[[4, 5, 3], [7, 5]], [[3, 5], [4, 4]], [[6, 5], [2, 5, 4]], [[4, 3, 2], [5, 4]]];
  const DURA = 7.5;
  return (d, { W, H, t, tinta, quieto }) => {
    const k = quieto ? 0 : Math.floor(t / DURA) % 4;
    const s = quieto ? 6 : t % DURA;
    const n = Math.floor((W / 2 - 2.6) / 4);
    const ancho = n * 4;
    const filas = Math.ceil(montos[k] / n);
    const sale = quieto ? 1 : 1 - suave((s - DURA + 0.6) / 0.6);
    [W / 2 - 1.6 - ancho, W / 2 + 1.6].forEach((x0, lado) => {
      let i = 0;
      partes[k][lado].forEach((m, j) => {
        for (let q = 0; q < m; q++, i++) {
          const cae = suave((s - 0.3 - j * 0.8 - q * 0.09) * 1.7);
          if (cae > 0) d.caja(x0 + (i % n) * 4 + 0.4, mezcla(-4, H - 5.4 - Math.floor(i / n) * 4, cae), 3.2, 3.2, j % 2 ? tinta.baja : tinta.media, sale * (j % 2 ? 1 : 0.8));
        }
      });
      d.traza(x0 - 0.2, H - 2.4 - filas * 4, ancho + 0.4, filas * 4 + 0.4, tinta.propia, suave((s - 4) / 1.4), sale);
    });
    d.linea(1.5, H - 1.4, W - 1.5, H - 1.4, tinta.baja, 0.9);
  };
})();

/** Planifica, programa, prueba y revisa: el borde de cada tarea se completa por etapas; si algo falla, retrocede. */
const mission: Dibujo = (() => {
  const rutas = [[0, 1, 2, 3, 4], [0, 1, 2, 1, 2, 3, 4], [0, 1, 2, 3, 4], [0, 1, 2, 3, 1, 2, 3, 4]];
  const DURA = 2.3;
  return (d, { W, H, t, tinta, quieto }) => {
    const carril = W / 4;
    const h = (H - 2) / 4;
    const w = carril * 0.56;
    for (let i = 1; i < 4; i++) d.linea(carril * i, 1, carril * i, H - 1, tinta.baja, 0.8);
    rutas.forEach((ruta, i) => {
      const q = quieto ? [2, 1, 3, 0][i] : (t / DURA + i * 1.7) % ruta.length;
      const j = Math.floor(q);
      const de = ruta[j];
      const hacia = ruta[j + 1] ?? 4;
      if (de >= 4) return;
      const k = suave((q - j) * 2.2 - 1.2);
      const centro = (e: number) => carril * e + carril / 2;
      const avance = (e: number) => (Math.min(e, 3) + 1) / 4;
      const x = mezcla(centro(de), centro(hacia), k) - w / 2;
      const y = 1.85 + h * i;
      d.caja(x, y, w, h - 1.7, tinta.baja, 1);
      d.traza(x, y, w, h - 1.7, tinta.propia, mezcla(avance(de), avance(hacia), k));
    });
  };
})();

/** Datos dispersos que se ordenan en una serie. */
const panama: Dibujo = (() => {
  const r = azar(23);
  const alturas = [1, 2, 2, 3, 4, 5];
  const orden = alturas.flatMap((h, x) => Array.from({ length: h }, (_, y): Punto => [x, y]));
  const sitios = Array.from({ length: 28 }, (_, i) => ({ peso: r(), x: i % 7, y: Math.floor(i / 7) })).sort((a, b) => a.peso - b.peso);
  const sueltos = orden.map((_, i) => ({ x: (sitios[i].x + 0.2 + r() * 0.5) / 7, y: (sitios[i].y + 0.15 + r() * 0.45) / 4, tras: r() }));
  return (d, { W, H, t, tinta, quieto }) => {
    const s = quieto ? 5.5 : t % 9.5;
    const paso = (W - 4) / 6;
    const alto = (H - 4) / 5;
    const sale = 1 - suave((s - 7.4) / 0.5);
    d.linea(1.5, H - 1.4, W - 1.5, H - 1.4, tinta.baja, 0.9);
    orden.forEach(([x, y], i) => {
      const { x: a, y: b, tras } = sueltos[i];
      const p = suave((s - 1 - tras * 1.1) * 0.9) * (1 - suave((s - 7.6 - tras * 0.5) * 1.3));
      d.caja(
        mezcla(1.5 + a * (W - 3), 2 + x * paso, p),
        mezcla(1 + b * (H - 3), H - 1.8 - (y + 1) * alto, p),
        mezcla(3, paso - 0.45, p),
        mezcla(1.8, alto - 0.35, p),
        i % 3 ? tinta.media : tinta.baja,
        i % 3 ? 0.8 : 1,
      );
    });
    alturas.forEach((h, x) => d.traza(1.78 + x * paso, H - 2.02 - h * alto, paso, h * alto + 0.1, tinta.propia, suave((s - 3.6 - x * 0.16) / 0.9), sale));
  };
})();

export const dibujos: Record<string, Dibujo> = {
  portada: desarrollo,
  erp,
  runescope,
  fincore,
  'mission-control': mission,
  'panama-economico': panama,
};
