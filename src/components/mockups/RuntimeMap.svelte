<script lang="ts">
  import BrowserFrame from './BrowserFrame.svelte';
  import { panelProgress, span } from '../../lib/progress.svelte';

  // Datos de ejemplo: una tienda ficticia levantada como Lab.
  const nodes = [
    { id: 'web', kind: 'web', name: 'Next.js', x: 20, y: 30, at: 0.1, detail: 'Frontend · 3 rutas observadas' },
    { id: 'api', kind: 'api', name: 'Spring Boot', x: 50, y: 30, at: 0.22, detail: 'API REST · 14 endpoints' },
    { id: 'db', kind: 'db', name: 'PostgreSQL', x: 80, y: 30, at: 0.34, detail: 'Base de datos · 9 tablas' },
    { id: 'cache', kind: 'cache', name: 'Redis', x: 50, y: 64, at: 0.46, detail: 'Caché de sesiones' },
    { id: 'worker', kind: 'worker', name: 'Cola de tareas', x: 80, y: 64, at: 0.56, detail: 'Envía correos de pedidos' },
  ] as const;

  const edges = [
    { from: 'web', to: 'api', at: 0.22, calls: 820 },
    { from: 'api', to: 'db', at: 0.34, calls: 610 },
    { from: 'api', to: 'cache', at: 0.46, calls: 390 },
    { from: 'cache', to: 'worker', at: 0.56, calls: 40, async: true },
  ] as const;

  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const W = 600;
  const H = 360;

  const progress = panelProgress('runescope');
  const p = $derived(progress.value);
  const live = $derived(p >= 0.68);
  const k = $derived(span(p, 0.68, 0.95));

  let tab = $state<'mapa' | 'carga'>('mapa');
  let hover = $state<string | null>(null);

  const touches = (e: (typeof edges)[number]) => hover !== null && (e.from === hover || e.to === hover);
  const fmt = new Intl.NumberFormat('es-PA');

  // Pruebas de carga de ejemplo: latencia p95 por escalón de usuarios virtuales.
  const load = [
    { vus: 10, ms: 38 },
    { vus: 50, ms: 42 },
    { vus: 100, ms: 57 },
    { vus: 200, ms: 96 },
    { vus: 400, ms: 210 },
  ];
</script>

<BrowserFrame url="runescope.app/labs/tienda-demo">
  <div class="app">
    <nav class="side" aria-label="Secciones del Lab">
      <span class="muted">Labs</span>
      <button class:on={tab === 'mapa'} onclick={() => (tab = 'mapa')}>Runtime Map</button>
      <button class:on={tab === 'carga'} onclick={() => (tab = 'carga')}>Pruebas de carga</button>
      <span class="muted">Registros</span>
    </nav>

    {#if tab === 'mapa'}
      <div class="map">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
          {#each edges as e}
            {@const a = byId[e.from]}
            {@const b = byId[e.to]}
            {@const t = span(p, e.at - 0.08, e.at + 0.04)}
            <line
              x1={(a.x / 100) * W}
              y1={(a.y / 100) * H}
              x2={(a.x / 100) * W + ((b.x - a.x) / 100) * W * t}
              y2={(a.y / 100) * H + ((b.y - a.y) / 100) * H * t}
              class:async={e.async}
              class:hot={touches(e)}
              class:dim={hover !== null && !touches(e)}
              class:flow={live}
            />
          {/each}
        </svg>

        {#each nodes as n}
          {@const shown = p >= n.at - 0.06}
          <button
            class="node"
            class:shown
            class:live
            class:dim={hover !== null && hover !== n.id && !edges.some((e) => touches(e) && (e.from === n.id || e.to === n.id))}
            style={`left:${n.x}%;top:${n.y}%`}
            onpointerenter={() => (hover = n.id)}
            onpointerleave={() => (hover = null)}
            onfocus={() => (hover = n.id)}
            onblur={() => (hover = null)}
            tabindex={shown ? 0 : -1}
          >
            <i>{n.kind}</i>{n.name}
            <span class="st">{live ? 'en marcha' : 'esperando'}</span>
            {#if hover === n.id && live}
              <span class="tip">
                {n.detail}
                {#each edges.filter((e) => e.from === n.id) as e}
                  <br />→ {byId[e.to].name}: {fmt.format(e.calls)} llamadas/min
                {/each}
              </span>
            {/if}
          </button>
        {/each}

        <div class="kpis">
          <div><b>{Math.round(k * 5)}</b>contenedores</div>
          <div><b>{fmt.format(Math.round(k * 1860))}</b>llamadas/min</div>
          <div><b>{Math.round(k * 42)} ms</b>p95 api</div>
          <div class="note">datos de ejemplo</div>
        </div>
      </div>
    {:else}
      <div class="load">
        <p class="hud">k6 · rampa de usuarios virtuales · p95 por escalón</p>
        <div class="bars">
          {#each load as l, i}
            <div class="bar-row">
              <span class="hud">{l.vus} VU</span>
              <div class="track"><span class:warn={l.ms > 150} style={`width:${(l.ms / 220) * 100}%;animation-delay:${i * 70}ms`}></span></div>
              <b>{l.ms} ms</b>
            </div>
          {/each}
        </div>
        <p class="hud note">datos de ejemplo · el umbral de 150 ms se cruza entre 200 y 400 VU</p>
      </div>
    {/if}
  </div>
</BrowserFrame>

<style>
  .app {
    display: grid;
    grid-template-columns: 150px 1fr;
    height: clamp(320px, 42vh, 400px);
  }
  .side {
    border-right: 1px solid var(--line);
    padding: 16px 10px;
    display: grid;
    align-content: start;
    gap: 4px;
    font-size: 13px;
  }
  .side > * {
    text-align: left;
    padding: 6px 8px;
    border-radius: 6px;
  }
  .side button {
    border: 0;
    background: none;
    color: var(--mut);
    transition: background 0.2s, color 0.2s;
  }
  .side button:hover {
    color: var(--ink);
  }
  .side button.on {
    background: rgb(143 211 255 / 0.08);
    color: var(--ink);
  }
  .muted {
    color: rgb(154 156 159 / 0.6);
  }

  .map {
    position: relative;
    background-image: radial-gradient(rgb(236 235 230 / 0.08) 1px, transparent 1px);
    background-size: 22px 22px;
  }
  svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  line {
    stroke: var(--ice);
    stroke-width: 1.5;
    vector-effect: non-scaling-stroke;
    transition: opacity 0.3s, stroke-width 0.3s;
  }
  line.async {
    stroke-dasharray: 4 5;
  }
  line.flow:not(.async) {
    stroke-dasharray: 10 6;
    animation: flow 1.2s linear infinite;
  }
  line.hot {
    stroke-width: 2.5;
  }
  line.dim {
    opacity: 0.2;
  }
  @keyframes flow {
    to {
      stroke-dashoffset: -16;
    }
  }

  .node {
    position: absolute;
    width: 132px;
    padding: 10px 12px;
    border-radius: 6px;
    background: #181b20;
    border: 1px solid rgb(236 235 230 / 0.12);
    color: var(--ink);
    font-size: 13px;
    text-align: left;
    transform: translate(-50%, -50%) scale(0.85);
    opacity: 0;
    transition: opacity 0.4s, transform 0.5s var(--ease-out), border-color 0.3s;
    cursor: default;
  }
  .node.shown {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
  .node.shown.dim {
    opacity: 0.35;
  }
  .node:hover,
  .node:focus-visible {
    border-color: rgb(143 211 255 / 0.5);
    z-index: 2;
  }
  .node i {
    display: block;
    font-style: normal;
    font-family: var(--mono);
    font-size: 10px;
    color: var(--mut);
  }
  .st {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-top: 6px;
    font-family: var(--mono);
    font-size: 10px;
    color: var(--mut);
  }
  .st::before {
    content: '';
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #3a3f46;
  }
  .live .st {
    color: var(--ice);
  }
  .live .st::before {
    background: var(--ice);
    box-shadow: 0 0 10px var(--ice);
  }
  .tip {
    position: absolute;
    left: 50%;
    top: calc(100% + 8px);
    translate: -50% 0;
    width: max-content;
    max-width: 230px;
    padding: 10px 12px;
    border-radius: 6px;
    background: #0b0c0e;
    box-shadow: 0 12px 32px rgb(0 0 0 / 0.6);
    font-family: var(--mono);
    font-size: 11px;
    line-height: 1.5;
    color: var(--ink-2);
  }

  .kpis {
    position: absolute;
    left: 16px;
    right: 16px;
    bottom: 14px;
    display: flex;
    gap: 24px;
    flex-wrap: wrap;
    font-family: var(--mono);
    font-size: 11px;
    color: var(--mut);
  }
  .kpis b {
    display: block;
    font-family: var(--sans);
    font-size: 20px;
    font-weight: 500;
    color: var(--ink);
    font-variant-numeric: tabular-nums;
  }
  .note {
    margin-left: auto;
    align-self: flex-end;
  }

  .load {
    padding: 22px 24px;
    display: grid;
    align-content: start;
    gap: 18px;
  }
  .load .hud {
    margin: 0;
  }
  .bars {
    display: grid;
    gap: 12px;
  }
  .bar-row {
    display: grid;
    grid-template-columns: 64px 1fr 64px;
    gap: 12px;
    align-items: center;
    font-size: 13px;
  }
  .bar-row b {
    font-weight: 500;
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  .track {
    height: 10px;
    border-radius: 999px;
    background: #181b20;
    overflow: hidden;
  }
  .track span {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: var(--ice);
    animation: grow 0.8s var(--ease-out) backwards;
  }
  .track span.warn {
    background: var(--warm);
  }
  @keyframes grow {
    from {
      width: 0;
    }
  }
  .load .note {
    margin: 0;
  }

  @media (max-width: 640px) {
    .app {
      grid-template-columns: 1fr;
      height: auto;
    }
    .side {
      display: flex;
      border-right: 0;
      border-bottom: 1px solid var(--line);
      padding: 8px;
      overflow-x: auto;
    }
    .side .muted {
      display: none;
    }
    .map {
      height: 320px;
    }
    .node {
      width: 96px;
      padding: 8px;
      font-size: 11px;
    }
    .kpis {
      gap: 14px;
    }
    .kpis b {
      font-size: 16px;
    }
  }
</style>
