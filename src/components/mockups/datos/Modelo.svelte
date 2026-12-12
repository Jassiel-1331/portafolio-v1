<script lang="ts">
  /**
   * Pantalla 2: el modelo dimensional del proyecto. Dos estrellas que solo comparten dim_tiempo.
   * Columnas y filas tomadas de pipeline/export_star_schema.py y de la última ejecución validada.
   */
  import { span } from '../../../lib/progress.svelte';

  let { t }: { t: number } = $props();

  type Id =
    | 'fact_indicadores'
    | 'fact_ipc'
    | 'dim_tiempo'
    | 'dim_indicador'
    | 'dim_escenario'
    | 'dim_cluster'
    | 'dim_division_ipc'
    | 'dim_base_ipc';

  interface Tabla {
    id: Id;
    x: number;
    y: number;
    /** Posición en móvil (x, y). */
    m: [number, number];
    hecho?: boolean;
    filas: number;
    grano: string;
    cols: string[];
    at: number;
  }

  const tablas: Tabla[] = [
    {
      id: 'fact_indicadores',
      m: [50, 25],
      x: 50,
      y: 27,
      hecho: true,
      filas: 360,
      grano: 'año × indicador × escenario',
      cols: [
        'observacion_key',
        'tiempo_key',
        'indicador_key',
        'escenario_key',
        'cluster_key',
        'anio',
        'valor',
        'valor_referencia',
        'variacion_anual',
        'residual',
        'r2_modelo',
        'mae_modelo',
        'modelo',
      ],
      at: 0.02,
    },
    {
      id: 'fact_ipc',
      m: [50, 73],
      x: 50,
      y: 75,
      hecho: true,
      filas: 170,
      grano: 'mes × división × base',
      cols: [
        'ipc_key',
        'tiempo_key',
        'division_key',
        'base_key',
        'fecha',
        'anio',
        'mes',
        'division',
        'base',
        'valor_ipc',
        'variacion_mensual_pct',
        'variacion_interanual_pct',
        'origen',
        'fuente',
      ],
      at: 0.08,
    },
    {
      id: 'dim_tiempo',
      m: [24, 50],
      x: 16,
      y: 51,
      filas: 111,
      grano: 'compartida: años y meses',
      cols: ['tiempo_key', 'fecha', 'anio', 'mes', 'trimestre', 'semestre', 'nombre_mes', 'periodicidad'],
      at: 0.14,
    },
    {
      id: 'dim_indicador',
      m: [24, 5],
      x: 16,
      y: 8,
      filas: 6,
      grano: 'un indicador por fila',
      cols: ['indicador_key', 'indicador', 'unidad', 'fuente', 'categoria'],
      at: 0.2,
    },
    {
      id: 'dim_escenario',
      m: [76, 5],
      x: 84,
      y: 8,
      filas: 3,
      grano: 'Real, Ajustado, Proyectado',
      cols: ['escenario_key', 'escenario', 'orden'],
      at: 0.25,
    },
    {
      id: 'dim_cluster',
      m: [76, 47],
      x: 84,
      y: 37,
      filas: 4,
      grano: 'régimen por K-Means',
      cols: ['cluster_key', 'cluster', 'cluster_etiqueta'],
      at: 0.3,
    },
    {
      id: 'dim_division_ipc',
      m: [24, 95],
      x: 84,
      y: 64,
      filas: 13,
      grano: 'Total y divisiones del IPC',
      cols: ['division_key', 'division'],
      at: 0.35,
    },
    {
      id: 'dim_base_ipc',
      m: [76, 95],
      x: 84,
      y: 92,
      filas: 2,
      grano: 'base 2013=100 o 2024=100',
      cols: ['base_key', 'base'],
      at: 0.4,
    },
  ];
  const byId = Object.fromEntries(tablas.map((tb) => [tb.id, tb])) as Record<Id, Tabla>;

  // Siete relaciones 1:*, de la dimensión al hecho.
  const rel: Array<[Id, Id]> = [
    ['dim_indicador', 'fact_indicadores'],
    ['dim_escenario', 'fact_indicadores'],
    ['dim_cluster', 'fact_indicadores'],
    ['dim_tiempo', 'fact_indicadores'],
    ['dim_tiempo', 'fact_ipc'],
    ['dim_division_ipc', 'fact_ipc'],
    ['dim_base_ipc', 'fact_ipc'],
  ];

  const aparece = $derived(tablas.map((tb) => span(t, tb.at, tb.at + 0.12)));
  const trazo = $derived(rel.map((_, i) => span(t, 0.3 + i * 0.05, 0.42 + i * 0.05)));
  const relaciones = $derived(trazo.filter((v) => v >= 1).length);

  // En pantallas angostas el diagrama se reacomoda en vertical.
  let movil = $state(false);
  $effect(() => {
    const mq = matchMedia('(max-width: 640px)');
    movil = mq.matches;
    const on = () => (movil = mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  });
  const X = (tb: Tabla) => (movil ? tb.m[0] : tb.x);
  const Y = (tb: Tabla) => (movil ? tb.m[1] : tb.y);

  let dw = $state(100);
  let dh = $state(100);

  let foco = $state<Id | null>(null);
  let fijo = $state<Id>('fact_indicadores');
  const sel = $derived(byId[foco ?? fijo]);
  const toca = (r: [Id, Id]) => r[0] === sel.id || r[1] === sel.id;
  const vecino = (id: Id) => id === sel.id || rel.some((r) => toca(r) && (r[0] === id || r[1] === id));
  const nf = new Intl.NumberFormat('es-PA');
</script>

<div class="scr">
  <div class="canvas">
    <div class="head">
      <h4>Modelo dimensional</h4>
      <p class="sub">
        Dos estrellas, dos granos. Solo <code>dim_tiempo</code> es compartida.
      </p>
    </div>

    <div class="diagram" bind:clientWidth={dw} bind:clientHeight={dh}>
      <svg viewBox={`0 0 ${dw} ${dh}`} aria-hidden="true">
        {#each rel as r, i}
          {@const a = byId[r[0]]}
          {@const b = byId[r[1]]}
          <line
            x1={(X(a) * dw) / 100}
            y1={(Y(a) * dh) / 100}
            x2={(X(b) * dw) / 100}
            y2={(Y(b) * dh) / 100}
            pathLength="1"
            class:hot={toca(r)}
            class:shared={r[0] === 'dim_tiempo'}
            style={`stroke-dashoffset:${1 - trazo[i]}`}
          />
        {/each}
      </svg>

      {#each tablas as tb, i}
        <button
          class="node"
          class:fact={tb.hecho}
          class:sel={sel.id === tb.id}
          class:dim={!vecino(tb.id)}
          style={`left:${X(tb)}%;top:${Y(tb)}%;--a:${aparece[i]}`}
          onpointerenter={() => (foco = tb.id)}
          onpointerleave={() => (foco = null)}
          onfocus={() => (foco = tb.id)}
          onblur={() => (foco = null)}
          onclick={() => (fijo = tb.id)}
          aria-pressed={fijo === tb.id}
          aria-label={`${tb.id}, ${tb.filas} filas`}
        >
          <span class="nm">{tb.id}</span>
          <span class="fl">{nf.format(tb.filas)} filas</span>
        </button>
      {/each}
    </div>

    <p class="foot">
      <span class="num">{relaciones}/7</span> relaciones activas · 1:* · filtro único dimensión → hecho
    </p>
  </div>

  <aside class="insp" aria-live="polite">
    <p class="k">{sel.hecho ? 'Tabla de hechos' : 'Dimensión'}</p>
    <h5>{sel.id}</h5>
    <p class="grano">{sel.grano}</p>
    <dl>
      <div><dt>Filas</dt><dd class="num">{nf.format(sel.filas)}</dd></div>
      <div><dt>Columnas</dt><dd class="num">{sel.cols.length}</dd></div>
    </dl>
    <ul>
      {#each sel.cols as c, i (sel.id + c)}
        <li class:pk={i === 0} class:fk={i > 0 && c.endsWith('_key')}>
          <code>{c}</code>
          {#if i === 0}<span>PK</span>{:else if c.endsWith('_key')}<span>FK</span>{/if}
        </li>
      {/each}
    </ul>
  </aside>
</div>

<style>
  .scr {
    container-type: inline-size;
    height: 100%;
    display: grid;
    grid-template-columns: minmax(0, 1fr) 196px;
    box-sizing: border-box;
  }
  .canvas {
    display: grid;
    grid-template-rows: auto minmax(0, 1fr) auto;
    gap: 10px;
    padding: 16px 18px 14px;
    min-width: 0;
    background-image: radial-gradient(rgb(236 235 230 / 0.07) 1px, transparent 1px);
    background-size: 16px 16px;
  }
  h4 {
    margin: 0;
    font-size: 15px;
    font-weight: 500;
    letter-spacing: -0.01em;
  }
  .sub {
    margin: 2px 0 0;
    color: var(--mut);
    font-size: 12px;
  }
  code {
    font-family: var(--mono);
    font-size: 11px;
  }
  .num {
    font-variant-numeric: tabular-nums;
  }
  .diagram {
    position: relative;
    margin: 18px 52px 18px;
    min-height: 0;
  }
  svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    overflow: visible;
    pointer-events: none;
  }
  line {
    stroke: rgb(236 235 230 / 0.22);
    stroke-width: 1.2;
    stroke-dasharray: 1;
    transition: stroke 0.3s;
  }
  line.shared {
    stroke: rgb(143 211 255 / 0.4);
  }
  line.hot {
    stroke: var(--ice);
    stroke-width: 1.6;
  }
  .node {
    position: absolute;
    z-index: 1;
    transform: translate(-50%, -50%) scale(calc(0.85 + var(--a) * 0.15));
    opacity: var(--a);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1px;
    padding: 6px 10px;
    border-radius: 8px;
    background: #181b20;
    border: 1px solid var(--line-2);
    font: inherit;
    color: var(--ink-2);
    cursor: pointer;
    white-space: nowrap;
    transition:
      border-color 0.25s,
      background 0.25s,
      color 0.25s,
      filter 0.25s;
  }
  .node.fact {
    padding: 9px 14px;
    background: #182232;
    border-color: rgb(143 211 255 / 0.35);
    color: var(--ink);
  }
  .node.dim {
    filter: brightness(0.6);
  }
  .node.sel {
    border-color: var(--ice);
    color: var(--ink);
    box-shadow: 0 0 0 4px rgb(143 211 255 / 0.1);
  }
  .node:focus-visible {
    outline: 2px solid var(--ice);
    outline-offset: 3px;
  }
  .nm {
    font-family: var(--mono);
    font-size: 11px;
  }
  .fact .nm {
    font-size: 12px;
  }
  .fl {
    font-size: 10px;
    color: var(--mut);
    font-variant-numeric: tabular-nums;
  }
  .foot {
    margin: 0;
    font-size: 11.5px;
    color: var(--mut);
  }
  .foot .num {
    color: var(--ice);
    font-family: var(--mono);
  }

  .insp {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 16px 14px;
    background: #121418;
    border-left: 1px solid var(--line);
    min-height: 0;
    overflow: hidden;
  }
  .k {
    margin: 0;
    font-family: var(--mono);
    font-size: 10px;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--mut);
  }
  h5 {
    margin: 0;
    font-family: var(--mono);
    font-weight: 400;
    font-size: 13px;
    color: var(--ice);
    overflow-wrap: anywhere;
  }
  .grano {
    margin: 0;
    font-size: 12px;
    color: var(--ink-2);
  }
  dl {
    display: flex;
    gap: 18px;
    margin: 4px 0 6px;
  }
  dt {
    font-size: 10.5px;
    color: var(--mut);
  }
  dd {
    margin: 0;
    font-size: 17px;
    letter-spacing: -0.01em;
  }
  ul {
    margin: 0;
    padding: 6px 0 0;
    list-style: none;
    border-top: 1px solid var(--line);
    display: grid;
    gap: 1px;
    min-height: 0;
    overflow: hidden;
  }
  li {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 6px;
    padding: 2px 0;
    color: var(--ink-2);
    animation: rise 0.35s var(--ease-out) both;
  }
  li code {
    font-size: 10.5px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  li span {
    font-family: var(--mono);
    font-size: 9px;
    color: var(--mut);
  }
  li.pk code,
  li.pk span {
    color: var(--warm);
  }
  li.fk span {
    color: var(--ice);
  }
  @keyframes rise {
    from {
      opacity: 0;
      transform: translateY(4px);
    }
  }

  @container (max-width: 700px) {
    .scr {
      grid-template-columns: minmax(0, 1fr) 172px;
    }
    .diagram {
      margin: 16px 4px;
    }
    .node {
      padding: 5px 8px;
    }
    .node.fact {
      padding: 7px 10px;
    }
    .nm {
      font-size: 10.5px;
    }
    .fact .nm {
      font-size: 11px;
    }
    .insp {
      padding: 14px 12px;
      gap: 4px;
    }
    li {
      padding: 1px 0;
    }
    li code {
      font-size: 10px;
    }
    dd {
      font-size: 15px;
    }
  }

  @media (max-width: 640px) {
    .scr {
      grid-template-columns: 1fr;
      grid-template-rows: minmax(0, 1fr) auto;
    }
    .canvas {
      padding: 12px 12px 8px;
    }
    .diagram {
      margin: 16px 8px;
    }
    .head .sub {
      font-size: 11.5px;
    }
    .node {
      padding: 4px 7px;
    }
    .node.fact {
      padding: 6px 9px;
    }
    .nm {
      font-size: 9.5px;
    }
    .fact .nm {
      font-size: 10.5px;
    }
    .fl {
      font-size: 9px;
    }
    .insp {
      border-left: 0;
      border-top: 1px solid var(--line);
      padding: 10px 12px 12px;
      gap: 4px;
      overflow: visible;
    }
    dl {
      display: none;
    }
    ul {
      display: flex;
      flex-wrap: wrap;
      flex: none;
      gap: 4px;
      padding-top: 8px;
    }
    li {
      padding: 1px 6px;
      border-radius: 4px;
      background: #181b20;
    }
    li span {
      display: none;
    }
    li code {
      font-size: 9.5px;
    }
  }
</style>
