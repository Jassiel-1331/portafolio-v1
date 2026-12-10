/**
 * Datos del proyecto de ejemplo que muestra el mockup de Mission Control.
 * Todo es ficticio: una tienda en línea inventada para ilustrar el flujo entre agentes.
 */

export type Verdict = null | 'aprobada' | 'devuelta' | 'descartada';

export type AgentId = 'plan' | 'code' | 'test' | 'review' | 'you';

export const agents: Array<{ id: AgentId; name: string; mono: string; does: string }> = [
  { id: 'plan', name: 'Planificador', mono: 'Pl', does: 'Divide la tarea en pasos y fija criterios de aceptación.' },
  { id: 'code', name: 'Programador', mono: 'Pg', does: 'Escribe el cambio en su propio git worktree, sin tocar main.' },
  { id: 'test', name: 'Pruebas', mono: 'Pr', does: 'Corre la suite. Si algo falla, la tarea vuelve al programador.' },
  { id: 'review', name: 'Revisor', mono: 'Rv', does: 'Lee el diff contra los criterios y deja observaciones.' },
  { id: 'you', name: 'Tú', mono: 'Tú', does: 'Ves el resultado y decides: aprobar, devolver o descartar.' },
];

/* ---------- Tablero ---------- */

export const columns = ['Pendiente', 'En curso', 'Revisión', 'Listo'] as const;

export interface Task {
  id: number;
  title: string;
  tag: string;
  /** Columna en cada umbral del avance del tablero: [desde, columna]. */
  steps: Array<[number, number]>;
}

export const tasks: Task[] = [
  { id: 11, title: 'Paginar pedidos', tag: 'api', steps: [[0, 3]] },
  { id: 12, title: 'Corregir zona horaria en reportes', tag: 'bug', steps: [[0, 2], [0.55, 3]] },
  { id: 13, title: 'Caché de imágenes del catálogo', tag: 'rendimiento', steps: [[0, 1], [0.72, 2]] },
  { id: 14, title: 'Agregar filtro por categoría', tag: 'frontend', steps: [] },
  { id: 15, title: 'Exportar pedidos a CSV', tag: 'api', steps: [[0, 0], [0.42, 1]] },
  { id: 16, title: 'Validar correo en el registro', tag: 'frontend', steps: [[0, 0]] },
];

export const colAt = (t: Task, local: number) => {
  let c = 0;
  for (const [from, col] of t.steps) if (local >= from) c = col;
  return c;
};

/* ---------- Tarea 14 en vivo ---------- */

/** Recorrido del chip: [t, carril, x 0..1]. Incluye la vuelta al programador. */
export const path1: Array<[number, number, number]> = [
  [0, 0, 0.04],
  [0.15, 0, 0.2],
  [0.2, 1, 0.27],
  [0.35, 1, 0.37],
  [0.4, 2, 0.47],
  [0.47, 2, 0.52],
  [0.52, 1, 0.45],
  [0.59, 1, 0.52],
  [0.64, 2, 0.62],
  [0.72, 3, 0.71],
  [0.85, 3, 0.8],
  [0.9, 4, 0.92],
  [1, 4, 0.92],
];

/** Segunda vuelta, cuando la persona devuelve la tarea. */
export const path2: Array<[number, number, number]> = [
  [0, 4, 0.92],
  [0.12, 1, 0.56],
  [0.34, 1, 0.62],
  [0.48, 2, 0.7],
  [0.66, 3, 0.8],
  [0.88, 4, 0.92],
  [1, 4, 0.92],
];

export const at = (path: Array<[number, number, number]>, t: number) => {
  for (let i = 1; i < path.length; i++) {
    const [t0, l0, x0] = path[i - 1];
    const [t1, l1, x1] = path[i];
    if (t <= t1) {
      const k = t1 === t0 ? 1 : (t - t0) / (t1 - t0);
      const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      return { lane: l0 + (l1 - l0) * e, x: x0 + (x1 - x0) * e };
    }
  }
  const [, l, x] = path[path.length - 1];
  return { lane: l, x };
};

export type Kind = 'info' | 'ok' | 'warn' | 'err' | 'cmd';
export interface LogLine {
  t: number;
  agent: AgentId;
  text: string;
  kind: Kind;
}

export const log1: LogLine[] = [
  { t: 0.02, agent: 'plan', kind: 'info', text: 'Lee T-14 y el código de /productos' },
  { t: 0.06, agent: 'plan', kind: 'info', text: 'Criterio 1 · Selector de categoría en /productos' },
  { t: 0.09, agent: 'plan', kind: 'info', text: 'Criterio 2 · La URL guarda el filtro (?categoria=)' },
  { t: 0.12, agent: 'plan', kind: 'info', text: 'Criterio 3 · Sin categoría se ven todos' },
  { t: 0.15, agent: 'plan', kind: 'ok', text: 'Plan listo · 3 criterios de aceptación' },
  { t: 0.21, agent: 'code', kind: 'cmd', text: 'git worktree add .worktrees/tarea-14' },
  { t: 0.25, agent: 'code', kind: 'info', text: 'M  src/lib/filtros.ts' },
  { t: 0.28, agent: 'code', kind: 'info', text: 'M  src/routes/productos/+page.svelte' },
  { t: 0.31, agent: 'code', kind: 'info', text: 'A  src/lib/filtros.test.ts' },
  { t: 0.35, agent: 'code', kind: 'ok', text: '3 archivos cambiados' },
  { t: 0.41, agent: 'test', kind: 'cmd', text: 'vitest run' },
  { t: 0.45, agent: 'test', kind: 'info', text: '23 pasadas' },
  { t: 0.47, agent: 'test', kind: 'err', text: '1 falla · «sin categoría muestra todo»' },
  { t: 0.5, agent: 'test', kind: 'warn', text: 'Vuelve al programador con el error' },
  { t: 0.55, agent: 'code', kind: 'info', text: 'Categoría vacía ya no filtra la lista' },
  { t: 0.59, agent: 'code', kind: 'ok', text: 'M  src/lib/filtros.ts · corregido' },
  { t: 0.66, agent: 'test', kind: 'ok', text: '24/24 pruebas pasadas' },
  { t: 0.74, agent: 'review', kind: 'info', text: 'Compara el diff con los 3 criterios' },
  { t: 0.77, agent: 'review', kind: 'warn', text: 'Obs. 1 · filtros.ts: normalizar mayúsculas' },
  { t: 0.8, agent: 'review', kind: 'warn', text: 'Obs. 2 · +page.svelte: falta aria-label' },
  { t: 0.85, agent: 'review', kind: 'ok', text: '2/2 observaciones resueltas' },
  { t: 0.92, agent: 'you', kind: 'info', text: 'Lista para tu decisión' },
];

export const log2: LogLine[] = [
  { t: 0.02, agent: 'you', kind: 'warn', text: 'Devuelta: usa «Todas las categorías» como opción vacía' },
  { t: 0.16, agent: 'code', kind: 'info', text: 'Aplica tu comentario en +page.svelte' },
  { t: 0.32, agent: 'code', kind: 'ok', text: 'M  src/routes/productos/+page.svelte' },
  { t: 0.52, agent: 'test', kind: 'ok', text: '24/24 pruebas pasadas' },
  { t: 0.7, agent: 'review', kind: 'ok', text: 'Sin observaciones nuevas' },
  { t: 0.9, agent: 'you', kind: 'info', text: 'Lista otra vez para tu decisión' },
];

/* ---------- Diff ---------- */

export interface DiffLine {
  k: ' ' | '+' | '-';
  o: number | null;
  n: number | null;
  s: string;
}
export interface DiffFile {
  path: string;
  name: string;
  lines: DiffLine[];
  add: number;
  del: number;
  /** Comentario del revisor después de la línea con este índice. */
  comment?: { after: number; text: string; fix: string };
}

function parse(src: string, start = 1) {
  const lines: DiffLine[] = [];
  let o = start;
  let n = start;
  for (const raw of src.replace(/^\n/, '').replace(/\n$/, '').split('\n')) {
    const k = (raw[0] as DiffLine['k']) ?? ' ';
    const s = raw.slice(2);
    if (k === '+') lines.push({ k, o: null, n: n++, s });
    else if (k === '-') lines.push({ k, o: o++, n: null, s });
    else lines.push({ k: ' ', o: o++, n: n++, s });
  }
  return {
    lines,
    add: lines.filter((l) => l.k === '+').length,
    del: lines.filter((l) => l.k === '-').length,
  };
}

const filtros = parse(`
  export type Producto = {
    id: number;
    nombre: string;
    categoria: string;
  };

- export function filtrar(lista: Producto[], q: string) {
-   return lista.filter((p) => p.nombre.includes(q));
+ export function filtrar(lista: Producto[], q: string, categoria = '') {
+   const cat = categoria.trim().toLowerCase();
+   const texto = q.toLowerCase();
+   return lista.filter(
+     (p) =>
+       p.nombre.toLowerCase().includes(texto) &&
+       (!cat || p.categoria.toLowerCase() === cat),
+   );
  }
`);

const pagina = parse(
  `
  <script lang="ts">
    import { page } from '$app/state';
    import { goto } from '$app/navigation';
    import { filtrar } from '$lib/filtros';

    let { data } = $props();
-   const lista = $derived(filtrar(data.productos, data.q));
+   const categoria = $derived(page.url.searchParams.get('categoria') ?? '');
+   const lista = $derived(filtrar(data.productos, data.q, categoria));
+
+   function elegir(e: Event) {
+     const v = (e.currentTarget as HTMLSelectElement).value;
+     goto(v ? \`?categoria=\${v}\` : '?', { keepFocus: true });
+   }
  </script>

+ <select aria-label="Categoría" value={categoria} onchange={elegir}>
+   <option value="">Todas</option>
+   {#each data.categorias as c}<option>{c}</option>{/each}
+ </select>
`,
);

const prueba = parse(`
+ import { describe, it, expect } from 'vitest';
+ import { filtrar } from './filtros';
+
+ const items = [
+   { id: 1, nombre: 'Café', categoria: 'Bebidas' },
+   { id: 2, nombre: 'Pan', categoria: 'Panadería' },
+ ];
+
+ describe('filtrar', () => {
+   it('filtra por categoría', () => {
+     expect(filtrar(items, '', 'bebidas')).toHaveLength(1);
+   });
+   it('sin categoría muestra todo', () => {
+     expect(filtrar(items, '')).toHaveLength(2);
+   });
+ });
`);

export const files: DiffFile[] = [
  {
    path: 'src/lib/',
    name: 'filtros.ts',
    ...filtros,
    comment: {
      after: 9,
      text: 'Normaliza mayúsculas: «Bebidas» y «bebidas» deben coincidir.',
      fix: 'Resuelta: el programador agregó toLowerCase() a ambos lados.',
    },
  },
  {
    path: 'src/routes/productos/',
    name: '+page.svelte',
    ...pagina,
    comment: {
      after: 16,
      text: 'El select necesita un nombre accesible.',
      fix: 'Resuelta: se agregó aria-label="Categoría".',
    },
  },
  { path: 'src/lib/', name: 'filtros.test.ts', ...prueba },
];

export const totals = {
  add: files.reduce((a, f) => a + f.add, 0),
  del: files.reduce((a, f) => a + f.del, 0),
};

/* Resaltado de sintaxis mínimo, calculado una sola vez. */
export type Tok = { c: string; s: string };
const KW =
  /^(export|type|function|return|const|let|import|from|as|describe|it|expect|each|if|else)\b/;
export function tokens(s: string): Tok[] {
  const out: Tok[] = [];
  let rest = s;
  while (rest.length) {
    let m: RegExpMatchArray | null;
    if ((m = rest.match(/^(['"`])(?:\\.|(?!\1).)*\1/))) out.push({ c: 'str', s: m[0] });
    else if ((m = rest.match(/^<\/?[a-z]+/))) out.push({ c: 'tag', s: m[0] });
    else if ((m = rest.match(/^\{[#/:][a-z]+/))) out.push({ c: 'tag', s: m[0] });
    else if ((m = rest.match(KW))) out.push({ c: 'kw', s: m[0] });
    else if ((m = rest.match(/^\$[a-z]+|^[A-Za-z_]\w*(?=\()/))) out.push({ c: 'fn', s: m[0] });
    else if ((m = rest.match(/^\d+/))) out.push({ c: 'num', s: m[0] });
    else if ((m = rest.match(/^[A-Za-z_$][\w$]*|^\s+|^./))) out.push({ c: '', s: m[0] });
    else break;
    rest = rest.slice(m![0].length);
  }
  // Une tokens vecinos sin clase para no crear demasiados nodos.
  return out.reduce<Tok[]>((acc, t) => {
    const last = acc[acc.length - 1];
    if (last && last.c === t.c && !t.c) last.s += t.s;
    else acc.push({ ...t });
    return acc;
  }, []);
}
