<script lang="ts">
  import { Tween } from 'svelte/motion';
  import { cubicOut } from 'svelte/easing';
  import { VUS, loadRuns, series, errSeries, edgeHealth, THRESHOLD, POINTS, type Vu, type NodeId } from './data';
  import { span } from '../../../lib/progress.svelte';

  interface Props {
    t: number;
  }
  let { t }: Props = $props();

  const uid = $props.id();
  const fmt = new Intl.NumberFormat('es-PA');
  const fmt1 = new Intl.NumberFormat('es-PA', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  let manual = $state<Vu | null>(null);
  const autoVu = $derived(VUS[Math.min(3, Math.floor(span(t, 0.06, 0.9) * 4))]);
  const vu = $derived(manual ?? autoVu);
  $effect(() => {
    if (t < 0.03) manual = null;
  });

  const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const opts = { duration: reduced ? 0 : 650, easing: cubicOut };
  const line = new Tween(series(50), opts);
  const errs = new Tween(errSeries(50), opts);
  const p95 = new Tween(loadRuns[50].p95, opts);
  const err = new Tween(0, opts);
  const rps = new Tween(loadRuns[50].rps, opts);
  $effect(() => {
    line.target = series(vu);
    errs.target = errSeries(vu);
    p95.target = loadRuns[vu].p95;
    err.target = loadRuns[vu].err;
    rps.target = loadRuns[vu].rps;
  });

  let w = $state(400);
  let h = $state(220);
  const PAD = { l: 34, r: 10, t: 10, b: 40 };
  const YMAX = 260;
  const ERR_H = 18;
  const iw = $derived(Math.max(10, w - PAD.l - PAD.r));
  const ih = $derived(Math.max(10, h - PAD.t - PAD.b));
  const X = (i: number) => PAD.l + (i / (POINTS - 1)) * iw;
  const Y = (v: number) => PAD.t + ih - (Math.min(v, YMAX) / YMAX) * ih;

  const linePath = $derived(line.current.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(''));
  const areaPath = $derived(`${linePath}L${X(POINTS - 1)},${PAD.t + ih}L${X(0)},${PAD.t + ih}Z`);
  const ty = $derived(Y(THRESHOLD));
  const over = $derived(loadRuns[vu].p95 > THRESHOLD);
  const reveal = $derived(span(t, 0, 0.1));

  // Mini mapa: misma topología que el Runtime Map.
  const mini: Array<{ id: NodeId; x: number; y: number }> = [
    { id: 'web', x: 14, y: 50 },
    { id: 'api', x: 44, y: 50 },
    { id: 'cache', x: 76, y: 16 },
    { id: 'db', x: 86, y: 56 },
    { id: 'worker', x: 70, y: 88 },
  ];
  const mp = Object.fromEntries(mini.map((n) => [n.id, n])) as Record<NodeId, { x: number; y: number }>;
  const miniEdges: Array<[NodeId, NodeId]> = [
    ['web', 'api'],
    ['api', 'cache'],
    ['api', 'db'],
    ['api', 'worker'],
    ['worker', 'db'],
  ];
  // La arista api → db es la primera en degradarse; luego web → api.
  const degradeOrder: Array<[NodeId, NodeId]> = [
    ['api', 'db'],
    ['web', 'api'],
  ];
  const worst = $derived(degradeOrder.find(([a, b]) => edgeHealth(vu, a, b) !== 'ok'));
</script>

<div class="ls">
  <div class="lhead">
    <div>
      <h3>Pruebas de carga</h3>
      <span class="meta">k6 · rampa de usuarios virtuales contra web → api</span>
    </div>
    <div class="seg" role="radiogroup" aria-label="Usuarios virtuales">
      {#each VUS as v}
        <button role="radio" aria-checked={vu === v} class:on={vu === v} onclick={() => (manual = v)}>{v}<small>&nbsp;VU</small></button>
      {/each}
    </div>
  </div>

  <div class="body">
    <div class="chart" bind:clientWidth={w} bind:clientHeight={h}>
      <svg viewBox={`0 0 ${w} ${h}`} aria-label={`Latencia p95 con ${vu} usuarios virtuales: ${loadRuns[vu].p95} ms`} role="img">
        <defs>
          <linearGradient id={`${uid}-g`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stop-color="#8fd3ff" stop-opacity="0.22" />
            <stop offset="1" stop-color="#8fd3ff" stop-opacity="0" />
          </linearGradient>
          <clipPath id={`${uid}-hi`}><rect x="0" y="0" width={w} height={Math.max(0, ty)} /></clipPath>
          <clipPath id={`${uid}-lo`}><rect x="0" y={ty} width={w} height={Math.max(0, h - ty)} /></clipPath>
          <clipPath id={`${uid}-rv`}><rect x="0" y="0" width={PAD.l + iw * reveal + 2} height={h} /></clipPath>
        </defs>

        {#each [0, 50, 100, 200, 250] as g}
          <line class="grid" x1={PAD.l} x2={w - PAD.r} y1={Y(g)} y2={Y(g)} />
          <text class="ax" x={PAD.l - 6} y={Y(g) + 3} text-anchor="end">{g}</text>
        {/each}

        <g clip-path={`url(#${uid}-rv)`}>
          <path d={areaPath} fill={`url(#${uid}-g)`} />
          <path d={linePath} class="ln" clip-path={`url(#${uid}-lo)`} />
          <path d={linePath} class="ln hot" clip-path={`url(#${uid}-hi)`} />
          {#each errs.current as e, i}
            {#if e > 0.01}
              <rect class="eb" x={X(i) - 2} width="4" y={h - 22 - (e / 5) * ERR_H} height={(e / 5) * ERR_H} rx="1" />
            {/if}
          {/each}
        </g>

        <line class="thr" x1={PAD.l} x2={w - PAD.r} y1={ty} y2={ty} />
        <text class="thr-t" x={w - PAD.r} y={ty - 5} text-anchor="end">umbral 150 ms</text>

        <line class="base" x1={PAD.l} x2={w - PAD.r} y1={h - 22} y2={h - 22} />
        <text class="ax" x={PAD.l} y={h - 8}>0:00</text>
        <text class="ax" x={PAD.l + iw / 2} y={h - 8} text-anchor="middle">1:00</text>
        <text class="ax" x={w - PAD.r} y={h - 8} text-anchor="end">2:00</text>
        <text class="ax err" x={PAD.l + 4} y={h - 26}>errores</text>
      </svg>
    </div>

    <aside class="side">
      <div class="kpi">
        <b class:warn={over}>{Math.round(p95.current)}<small> ms</small></b>
        <span>p95 web → api</span>
      </div>
      <div class="pair">
        <div class="kpi sm">
          <b class:warn={loadRuns[vu].err > 1}>{fmt1.format(err.current)}<small> %</small></b>
          <span>errores</span>
        </div>
        <div class="kpi sm">
          <b>{fmt.format(Math.round(rps.current))}</b>
          <span>peticiones/s</span>
        </div>
      </div>
      <span class="verdict" class:bad={over}>{over ? 'Supera 150 ms' : 'Bajo el umbral'}</span>

      <div class="mini">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {#each miniEdges as [a, b]}
            {@const st = edgeHealth(vu, a, b)}
            <line x1={mp[a].x} y1={mp[a].y} x2={mp[b].x} y2={mp[b].y} class={st} />
          {/each}
        </svg>
        {#each mini as n}
          <span class="mn" style={`left:${n.x}%;top:${n.y}%`}>{n.id}</span>
        {/each}
      </div>
      <span class="deg" class:bad={worst !== undefined}>
        {#if worst}Primera en degradarse: <b>{worst[0]} → {worst[1]}</b>{:else}Ninguna arista degradada{/if}
      </span>
      <span class="note">datos de ejemplo</span>
    </aside>
  </div>
</div>

<style>
  .ls {
    height: 100%;
    display: flex;
    flex-direction: column;
    container-type: size;
  }
  .lhead {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    padding: 16px clamp(14px, 2.4vw, 24px) 4px;
  }
  h3 {
    margin: 0;
    font-size: 17px;
    font-weight: 500;
    letter-spacing: -0.01em;
  }
  .lhead > div {
    min-width: 0;
  }
  .meta {
    display: block;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    font-family: var(--mono);
    font-size: 10px;
    color: var(--mut);
  }
  .seg {
    display: flex;
    padding: 3px;
    gap: 2px;
    border-radius: 8px;
    background: #181b20;
    flex: none;
  }
  .seg button {
    height: 26px;
    padding: 0 10px;
    border: 0;
    border-radius: 6px;
    background: none;
    color: var(--mut);
    font: 500 12px var(--sans);
    font-variant-numeric: tabular-nums;
    cursor: pointer;
    transition:
      background 0.2s,
      color 0.2s;
  }
  .seg small {
    font-size: 10px;
    font-weight: 400;
  }
  .seg button:hover {
    color: var(--ink);
  }
  .seg button.on {
    background: #2a2e34;
    color: var(--ink);
    box-shadow: 0 1px 0 rgb(255 255 255 / 0.06) inset;
  }
  .seg button:focus-visible {
    outline: 2px solid var(--ice);
    outline-offset: 1px;
  }

  .body {
    flex: 1;
    min-height: 0;
    display: grid;
    grid-template-columns: minmax(0, 1fr) 176px;
  }
  .chart {
    position: relative;
    min-width: 0;
    min-height: 0;
    padding: 0;
    margin: 8px 6px 8px clamp(6px, 1.4vw, 14px);
  }
  .chart svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  .grid {
    stroke: rgb(236 235 230 / 0.06);
  }
  .base {
    stroke: rgb(236 235 230 / 0.12);
  }
  .ax {
    font-family: var(--mono);
    font-size: 9.5px;
    fill: rgb(154 156 159 / 0.75);
  }
  .ax.err {
    fill: rgb(255 122 69 / 0.7);
  }
  .ln {
    fill: none;
    stroke: var(--ice);
    stroke-width: 1.8;
    stroke-linejoin: round;
  }
  .ln.hot {
    stroke: var(--warm);
  }
  .eb {
    fill: var(--warm);
    opacity: 0.85;
  }
  .thr {
    stroke: var(--warm);
    stroke-dasharray: 4 4;
    opacity: 0.7;
  }
  .thr-t {
    font-family: var(--mono);
    font-size: 9.5px;
    fill: var(--warm);
  }

  .side {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 12px 18px 14px 16px;
    border-left: 1px solid var(--line);
    min-height: 0;
  }
  .kpi b {
    display: block;
    font-size: 30px;
    font-weight: 400;
    letter-spacing: -0.02em;
    line-height: 1.05;
    font-variant-numeric: tabular-nums;
    transition: color 0.3s;
  }
  .kpi.sm b {
    font-size: 17px;
  }
  .kpi b.warn {
    color: var(--warm);
  }
  .kpi small {
    font-size: 11px;
    color: var(--mut);
  }
  .kpi span {
    font-family: var(--mono);
    font-size: 9.5px;
    color: var(--mut);
  }
  .pair {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }
  .verdict {
    align-self: flex-start;
    padding: 3px 8px;
    border-radius: 99px;
    background: rgb(126 224 168 / 0.08);
    color: #7ee0a8;
    font-family: var(--mono);
    font-size: 10px;
    transition:
      color 0.3s,
      background 0.3s;
  }
  .verdict.bad {
    background: rgb(255 122 69 / 0.1);
    color: var(--warm);
  }
  .mini {
    position: relative;
    flex: 1;
    min-height: 70px;
    max-height: 130px;
    margin: 4px 10px 0;
  }
  .mini svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    overflow: visible;
  }
  .mini line {
    stroke: rgb(143 211 255 / 0.5);
    stroke-width: 1.4;
    vector-effect: non-scaling-stroke;
    transition: stroke 0.4s;
  }
  .mini line.warn {
    stroke: #f3b37f;
  }
  .mini line.bad {
    stroke: var(--warm);
    stroke-width: 2.4;
    filter: drop-shadow(0 0 3px rgb(255 122 69 / 0.7));
  }
  .mn {
    position: absolute;
    translate: -50% -50%;
    padding: 1px 5px;
    border-radius: 4px;
    background: #1d2025;
    box-shadow: inset 0 0 0 1px rgb(236 235 230 / 0.1);
    font-family: var(--mono);
    font-size: 9px;
    color: var(--ink-2);
  }
  .deg {
    font-size: 11px;
    line-height: 1.35;
    color: var(--mut);
  }
  .deg b {
    white-space: nowrap;
    font-weight: 400;
    font-family: var(--mono);
    font-size: 10.5px;
    color: var(--ink);
  }
  .deg.bad b {
    color: var(--warm);
  }
  .note {
    margin-top: auto;
    font-family: var(--mono);
    font-size: 9.5px;
    color: rgb(154 156 159 / 0.6);
  }

  @container (max-height: 400px) {
    .kpi b {
      font-size: 24px;
    }
    .side {
      gap: 7px;
    }
  }
  @container (max-width: 520px) {
    .lhead {
      flex-direction: column;
      gap: 8px;
    }
    .seg {
      align-self: stretch;
    }
    .seg button {
      flex: 1;
    }
    .body {
      grid-template-columns: 1fr;
      grid-template-rows: minmax(0, 1fr) auto;
    }
    .side {
      display: grid;
      grid-template-columns: auto 1fr;
      grid-template-areas:
        'k mini'
        'p mini'
        'v deg';
      gap: 6px 14px;
      padding: 10px 14px 12px;
      border-left: 0;
      border-top: 1px solid var(--line);
    }
    .side > .kpi {
      grid-area: k;
    }
    .pair {
      grid-area: p;
    }
    .verdict {
      grid-area: v;
      align-self: center;
      justify-self: start;
    }
    .mini {
      grid-area: mini;
      min-height: 64px;
      margin: 4px 8px;
    }
    .deg {
      grid-area: deg;
      align-self: center;
    }
    .note {
      display: none;
    }
    .kpi b {
      font-size: 24px;
    }
  }
</style>
