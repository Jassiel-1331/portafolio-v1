/**
 * Datos de ejemplo del Lab de Runescope. El repositorio "acme/tienda-demo" es inventado:
 * la estructura de las pantallas sigue a la app real; los nombres, rutas y cifras no son de ningún proyecto real.
 */
export const LAB = 'tienda-demo';
export const REPO = 'acme/tienda-demo';

export type Phase = 'espera' | 'preparando' | 'marcha' | 'cerrando' | 'fallo' | 'completado';

export const LEGEND: Array<{ id: Phase; t: string; d: string }> = [
  { id: 'espera', t: 'En espera', d: 'Respiración lenta. Está listo, pero no recibe trabajo.' },
  { id: 'preparando', t: 'Preparando', d: 'Órbita pausada. Clona, detecta o construye.' },
  { id: 'marcha', t: 'En marcha', d: 'Flujo rápido. Ejecuta o recibe llamadas ahora.' },
  { id: 'cerrando', t: 'Cerrando', d: 'Vaivén. Termina o se detiene.' },
  { id: 'fallo', t: 'Con fallo', d: 'Sacudida y pausa. Algo falló: mira el detalle.' },
  { id: 'completado', t: 'Completado', d: 'Se asienta. Terminó y ya no cambia.' },
];

export const NODES = [
  { id: 'frontend', name: 'Frontend', tech: 'Angular', cpu: 3.1, mem: 9, port: 41087, kind: 'web' },
  { id: 'api', name: 'NestJS', tech: 'NestJS', cpu: 7.4, mem: 22, port: 41084, kind: 'api' },
  { id: 'db', name: 'PostgreSQL', tech: 'PostgreSQL 17', cpu: 2.2, mem: 14, port: 0, kind: 'db' },
] as const;
export type NodeId = (typeof NODES)[number]['id'];

export const EDGES = [
  { from: 'frontend', to: 'api', label: 'HTTP', p95: 38, rps: 184 },
  { from: 'api', to: 'db', label: 'JDBC', p95: 6, rps: 412 },
] as const;

export type Level = 'Info' | 'Aviso';
export const LOG: Array<{ at: string; lvl: Level; src: string; msg: string }> = [
  { at: '21:26:24', lvl: 'Info', src: 'Lab', msg: 'Ejecución solicitada' },
  { at: '21:26:25', lvl: 'Info', src: 'PostgreSQL', msg: 'Imagen postgres:17.6 disponible en la caché' },
  { at: '21:26:25', lvl: 'Info', src: 'PostgreSQL', msg: `Clonando https://github.com/${REPO} (rama main)` },
  { at: '21:26:26', lvl: 'Info', src: 'PostgreSQL', msg: '12 scripts de inicio desde database/init' },
  { at: '21:26:26', lvl: 'Info', src: 'NestJS', msg: `Clonando https://github.com/${REPO} (rama main)` },
  { at: '21:26:27', lvl: 'Info', src: 'NestJS', msg: 'Sin Dockerfile en la raíz: Railpack detecta la tecnología' },
  { at: '21:26:36', lvl: 'Info', src: 'NestJS', msg: 'Detectado: node · npm · node 24 · arranca con «npm run start»' },
  { at: '21:26:36', lvl: 'Aviso', src: 'NestJS', msg: 'Railpack: package-lock.json detected, assuming npm' },
  { at: '21:26:58', lvl: 'Info', src: 'Frontend', msg: 'Build de Angular listo en 21 s' },
  { at: '21:27:04', lvl: 'Info', src: 'Lab', msg: '3 contenedores en red propia · eBPF adjunto' },
  { at: '21:27:05', lvl: 'Info', src: 'Lab', msg: 'En ejecución y bajo observación' },
];

export const STEPS = ['Solicitada', 'Preparar', 'Iniciar', 'En ejecución'] as const;

/** Curva de una prueba de carga de ejemplo: usuarios, peticiones por segundo y p95 en ms. */
export const LOAD = Array.from({ length: 31 }, (_, i) => {
  const u = Math.round((i / 30) * 200);
  const rps = Math.round(184 * (1 - Math.exp(-i / 7)) + Math.sin(i * 1.7) * 4);
  const p95 = Math.round(140 + (i > 18 ? (i - 18) ** 2 * 9 : i * 3) + Math.cos(i * 1.3) * 12);
  return { u, rps: Math.max(0, rps), p95 };
});

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
