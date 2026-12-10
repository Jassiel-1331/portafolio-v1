/**
 * Datos de ejemplo del Lab "tienda-demo" para el mockup de Runescope.
 * Las cifras (llamadas, latencias, tiempos) son ilustrativas, no mediciones reales.
 */

export type NodeId = 'web' | 'api' | 'db' | 'cache' | 'worker';

export interface Service {
  id: NodeId;
  tech: string;
  role: string;
  /** Cómo se obtiene la imagen del contenedor. */
  build: 'railpack' | 'imagen';
}

export const services: Service[] = [
  { id: 'web', tech: 'Next.js', role: 'Frontend', build: 'railpack' },
  { id: 'api', tech: 'Spring Boot', role: 'API REST', build: 'railpack' },
  { id: 'db', tech: 'PostgreSQL', role: 'Base de datos', build: 'imagen' },
  { id: 'cache', tech: 'Redis', role: 'Caché', build: 'imagen' },
  { id: 'worker', tech: 'Cola de tareas', role: 'Proceso en segundo plano', build: 'railpack' },
];

export const byId = Object.fromEntries(services.map((s) => [s.id, s])) as Record<NodeId, Service>;

export const REPO = 'github.com/acme/tienda-demo';
export const LAB = 'tienda-demo';

/** Líneas del log de construcción. `at` es el avance local (0..1) en el que aparece. */
export interface LogLine {
  at: number;
  svc: NodeId | null;
  text: string;
  tone?: 'ok' | 'warn' | 'dim';
}

export const buildLog: LogLine[] = [
  { at: 0.02, svc: null, text: 'clonando acme/tienda-demo con la GitHub App', tone: 'dim' },
  { at: 0.07, svc: null, text: 'red lab-tienda-demo creada' },
  { at: 0.12, svc: 'web', text: 'detectando Dockerfile… no encontrado', tone: 'warn' },
  { at: 0.16, svc: 'web', text: 'usando Railpack (versión fijada)' },
  { at: 0.2, svc: 'api', text: 'detectando Dockerfile… no encontrado', tone: 'warn' },
  { at: 0.24, svc: 'api', text: 'usando Railpack (versión fijada)' },
  { at: 0.28, svc: 'worker', text: 'detectando Dockerfile… no encontrado', tone: 'warn' },
  { at: 0.31, svc: 'worker', text: 'usando Railpack (versión fijada)' },
  { at: 0.34, svc: 'db', text: 'imagen de PostgreSQL, sin build' },
  { at: 0.37, svc: 'cache', text: 'imagen de Redis, sin build' },
  { at: 0.42, svc: 'web', text: 'instalando dependencias' },
  { at: 0.48, svc: 'api', text: 'instalando dependencias' },
  { at: 0.54, svc: 'worker', text: 'instalando dependencias' },
  { at: 0.6, svc: 'db', text: 'imagen lista', tone: 'ok' },
  { at: 0.63, svc: 'cache', text: 'imagen lista', tone: 'ok' },
  { at: 0.7, svc: 'web', text: 'compilando' },
  { at: 0.74, svc: 'api', text: 'compilando' },
  { at: 0.8, svc: 'worker', text: 'imagen lista', tone: 'ok' },
  { at: 0.84, svc: 'web', text: 'imagen lista', tone: 'ok' },
  { at: 0.88, svc: 'api', text: 'imagen lista', tone: 'ok' },
  { at: 0.91, svc: null, text: 'levantando 5 contenedores aislados' },
  { at: 0.95, svc: null, text: 'Lab en marcha', tone: 'ok' },
];

/** Tramo de avance local de la barra de cada servicio. */
export const buildSpans: Record<NodeId, [number, number]> = {
  web: [0.12, 0.84],
  api: [0.2, 0.88],
  worker: [0.28, 0.8],
  db: [0.34, 0.6],
  cache: [0.37, 0.63],
};

/** Límites por contenedor (hechos del proyecto). */
export const limits = [
  { k: 'Memoria', v: '512', u: 'MB' },
  { k: 'CPU', v: '1', u: 'núcleo' },
  { k: 'Procesos', v: '256', u: 'PIDs' },
];

/* ---------- Runtime Map ---------- */

export interface MapNode {
  id: NodeId;
  x: number;
  y: number;
  /** Posición en móvil (más compacta). */
  mx: number;
  my: number;
  p95: number;
  rpm: number;
}

export const mapNodes: MapNode[] = [
  { id: 'web', x: 12, y: 50, mx: 50, my: 12, p95: 64, rpm: 820 },
  { id: 'api', x: 38, y: 50, mx: 50, my: 40, p95: 38, rpm: 820 },
  { id: 'cache', x: 64, y: 18, mx: 17, my: 72, p95: 1, rpm: 390 },
  { id: 'db', x: 86, y: 50, mx: 50, my: 86, p95: 12, rpm: 645 },
  { id: 'worker', x: 64, y: 82, mx: 83, my: 72, p95: 180, rpm: 40 },
];

export interface MapEdge {
  from: NodeId;
  to: NodeId;
  rpm: number;
  p95: number;
  proto: string;
  async?: boolean;
}

export const mapEdges: MapEdge[] = [
  { from: 'web', to: 'api', rpm: 820, p95: 38, proto: 'HTTP' },
  { from: 'api', to: 'cache', rpm: 390, p95: 1, proto: 'Redis' },
  { from: 'api', to: 'db', rpm: 610, p95: 12, proto: 'SQL' },
  { from: 'api', to: 'worker', rpm: 40, p95: 2, proto: 'cola', async: true },
  { from: 'worker', to: 'db', rpm: 35, p95: 9, proto: 'SQL' },
];

export interface Req {
  m: string;
  path: string;
  code?: number;
  ms: number;
}

/** Últimas peticiones observadas por nodo (ejemplo). */
export const recent: Record<NodeId, Req[]> = {
  web: [
    { m: 'GET', path: '/', code: 200, ms: 41 },
    { m: 'GET', path: '/productos', code: 200, ms: 63 },
    { m: 'GET', path: '/carrito', code: 200, ms: 37 },
    { m: 'POST', path: '/checkout', code: 201, ms: 118 },
  ],
  api: [
    { m: 'GET', path: '/api/productos', code: 200, ms: 34 },
    { m: 'GET', path: '/api/productos/42', code: 200, ms: 18 },
    { m: 'POST', path: '/api/pedidos', code: 201, ms: 88 },
    { m: 'GET', path: '/api/carrito', code: 200, ms: 9 },
  ],
  db: [
    { m: 'SELECT', path: 'productos', ms: 3 },
    { m: 'INSERT', path: 'pedidos', ms: 7 },
    { m: 'SELECT', path: 'pedidos', ms: 5 },
    { m: 'UPDATE', path: 'inventario', ms: 6 },
  ],
  cache: [
    { m: 'GET', path: 'sesion:7f3a…', ms: 0.4 },
    { m: 'SET', path: 'carrito:7f3a…', ms: 0.6 },
    { m: 'GET', path: 'productos:destacados', ms: 0.3 },
    { m: 'DEL', path: 'carrito:91c2…', ms: 0.5 },
  ],
  worker: [
    { m: 'TAREA', path: 'correo de pedido #1043', ms: 182 },
    { m: 'TAREA', path: 'correo de pedido #1042', ms: 175 },
    { m: 'TAREA', path: 'correo de pedido #1041', ms: 190 },
  ],
};

/* ---------- Pruebas de carga ---------- */

export const VUS = [50, 100, 200, 400] as const;
export type Vu = (typeof VUS)[number];

export const THRESHOLD = 150;

export const loadRuns: Record<Vu, { p95: number; err: number; rps: number }> = {
  50: { p95: 42, err: 0, rps: 180 },
  100: { p95: 57, err: 0, rps: 350 },
  200: { p95: 96, err: 0.2, rps: 640 },
  400: { p95: 210, err: 3.8, rps: 790 },
};

/** Serie de latencia p95 durante la prueba: rampa y meseta, con una oscilación fija. */
export const POINTS = 36;
export function series(vu: Vu): number[] {
  const { p95 } = loadRuns[vu];
  const base = 30;
  return Array.from({ length: POINTS }, (_, i) => {
    const t = i / (POINTS - 1);
    const ramp = Math.min(1, t / 0.35);
    const eased = 1 - Math.pow(1 - ramp, 2);
    const wobble = Math.sin(i * 1.7) * 0.05 + Math.sin(i * 0.6 + 1) * 0.04;
    return Math.max(18, base + (p95 - base) * eased * (1 + wobble * (vu >= 200 ? 1.6 : 1)));
  });
}

/** Errores (%) por punto de la serie; solo aparecen pasada la rampa. */
export function errSeries(vu: Vu): number[] {
  const { err } = loadRuns[vu];
  return Array.from({ length: POINTS }, (_, i) => {
    const t = i / (POINTS - 1);
    if (t < 0.3 || err === 0) return 0;
    return Math.max(0, err * (0.6 + 0.5 * Math.abs(Math.sin(i * 2.3))));
  });
}

/** Estado de cada arista del mini mapa según la carga. */
export function edgeHealth(vu: Vu, from: NodeId, to: NodeId): 'ok' | 'warn' | 'bad' {
  const key = `${from}-${to}`;
  if (key === 'api-db') return vu >= 400 ? 'bad' : vu >= 200 ? 'warn' : 'ok';
  if (key === 'web-api') return vu >= 400 ? 'warn' : 'ok';
  return 'ok';
}
