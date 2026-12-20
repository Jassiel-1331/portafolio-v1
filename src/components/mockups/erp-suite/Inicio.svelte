<script lang="ts">
  import Icon from './Icon.svelte';
  import { kpis, pipeline, valuation, months, suppliers } from './data';
  import { span, ease, fmt } from './util';

  let { local }: { local: number } = $props();

  const tk = $derived(ease(span(local, 0, 0.32)));
  // Recorrido del pedido por las 6 etapas (0..5).
  const s = $derived(span(local, 0.28, 0.86) * (pipeline.length - 1));
  const tc = $derived(span(local, 0.55, 1));
  const W = 260;
  const Hc = 96;
  const pts = valuation.map((v, i) => [14 + (i * (W - 28)) / (valuation.length - 1), Hc - 10 - v * (Hc - 24)]);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ');
</script>

<div class="home">
  <div class="cards">
    {#each kpis as k, i}
      <article class="card" style={`--c:${k.color}`}>
        <header><span class="ic"><Icon name={k.icon} size={14} /></span>{k.key}</header>
        <p class="big">
          <b class="num">{fmt(k.value * tk)}</b>
          <span class="tag">{k.tag}</span>
        </p>
        <div class="bar" aria-hidden="true">
          {#each k.split as w, j}
            <span style={`width:${w * 100 * ease(span(local, 0.04 * i + j * 0.04, 0.3 + j * 0.04))}%;opacity:${1 - j * 0.3}`}></span>
          {/each}
        </div>
        <p class="row"><span><i></i>{k.a[0]}</span><b class="num">{k.a[1]}</b></p>
        <p class="foot">{k.foot}</p>
      </article>
    {/each}
  </div>

  <section class="panel pipe">
    <header>
      <b><i class="dot"></i>Estado de los pedidos</b>
      <span class="live"><i></i>En curso</span>
      <span class="meta num">{fmt(pipeline.reduce((a, p, i) => a + p.n * span(s, i - 0.4, i + 0.2), 0))} documentos · 6 etapas</span>
    </header>
    <div class="track">
      <span class="rail" aria-hidden="true"><span style={`width:${(s / (pipeline.length - 1)) * 100}%`}></span></span>
      {#each pipeline as st, i}
        {@const on = s >= i - 0.05}
        {@const cur = Math.round(s) === i && local < 0.98}
        <div class="stage" class:on class:cur>
          <span class="node"><Icon name={st.icon} size={17} /></span>
          <span class="lbl">{st.name} <b class="num">{fmt(st.n * span(s, i - 0.4, i + 0.2))}</b></span>
        </div>
      {/each}
    </div>
  </section>

  <div class="ind">
    <section class="panel chart">
      <header><b>Valoración del inventario</b><span class="tag">Top 5</span></header>
      <svg viewBox={`0 0 ${W} ${Hc}`} preserveAspectRatio="none" aria-hidden="true">
        {#each [0.25, 0.5, 0.75] as g}
          <line x1="0" x2={W} y1={Hc * g} y2={Hc * g} class="grid" />
        {/each}
        <line x1="0" x2={W} y1={Hc * 0.3} y2={Hc * 0.3} class="goal" />
        {#each pts as p, i}
          <rect x={p[0] - 7} width="14" y={Hc - 8 - (Hc - p[1] - 8) * 0.55 * ease(span(tc, i * 0.08, 0.5 + i * 0.08))} height={(Hc - p[1] - 8) * 0.55 * ease(span(tc, i * 0.08, 0.5 + i * 0.08))} rx="2" class="col" />
        {/each}
        <path d={line} pathLength="1" class="ln" style={`stroke-dashoffset:${1 - ease(span(tc, 0.2, 0.9))}`} />
        {#each pts as p, i}
          <circle cx={p[0]} cy={p[1]} r="2.6" class="pt" style={`opacity:${span(tc, 0.25 + i * 0.11, 0.35 + i * 0.11)}`} />
        {/each}
      </svg>
      <div class="months">{#each months as m}<span>{m}</span>{/each}</div>
    </section>
    <section class="panel chart sup">
      <header><b>Compras a proveedores</b><span class="tag">Top 4</span></header>
      <ul>
        {#each suppliers as sp, i}
          <li>
            <span>{sp.n}</span>
            <span class="hb"><i style={`width:${sp.v * 100 * ease(span(tc, 0.1 + i * 0.1, 0.6 + i * 0.1))}%;background:${sp.c}`}></i></span>
          </li>
        {/each}
      </ul>
    </section>
  </div>
</div>

<style>
  .home {
    height: 100%;
    overflow: hidden;
    padding: 12px 14px;
    display: grid;
    grid-template-rows: auto auto minmax(0, 1fr);
    gap: 10px;
  }
  .cards {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 8px;
  }
  .card,
  .panel {
    background: var(--s-card);
    border: 1px solid var(--s-line);
    border-radius: 12px;
    box-shadow: 0 1px 2px rgb(15 23 42 / 0.04);
  }
  .card {
    padding: 9px 10px 8px;
    min-width: 0;
  }
  .card header {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 11px;
    color: var(--s-ink-2);
  }
  .ic {
    display: grid;
    place-items: center;
    width: 20px;
    height: 20px;
    border-radius: 6px;
    background: color-mix(in srgb, var(--c) 10%, white);
    color: var(--c);
  }
  .big {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 6px 0 6px;
  }
  .big b {
    font-size: 19px;
    font-weight: 600;
    color: var(--s-ink);
    letter-spacing: -0.02em;
  }
  .tag {
    padding: 1px 6px;
    border-radius: 99px;
    background: color-mix(in srgb, var(--c, #2563eb) 12%, white);
    color: var(--c, #2563eb);
    font-size: 9.5px;
    font-weight: 600;
    white-space: nowrap;
  }
  .bar {
    display: flex;
    gap: 2px;
    height: 5px;
    border-radius: 3px;
    background: #eef2f7;
    overflow: hidden;
  }
  .bar span {
    background: var(--c);
  }
  .row {
    display: flex;
    justify-content: space-between;
    gap: 6px;
    margin: 7px 0 0;
    font-size: 10px;
    color: var(--s-ink-2);
    white-space: nowrap;
  }
  .row span {
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .row i {
    display: inline-block;
    width: 6px;
    height: 6px;
    margin-right: 5px;
    border-radius: 2px;
    background: var(--c);
  }
  .row b {
    color: var(--s-ink);
    font-weight: 600;
  }
  .foot {
    margin: 4px 0 0;
    font-size: 9.5px;
    color: var(--s-mut);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .panel {
    padding: 10px 14px;
  }
  .panel header {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 12px;
    color: var(--s-ink);
  }
  .panel header b {
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 7px;
  }
  .dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #94a3b8;
  }
  .live {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 10.5px;
    color: var(--s-mut);
  }
  .live i {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: var(--s-blue);
    animation: blink 1.6s infinite;
  }
  @keyframes blink {
    50% {
      opacity: 0.25;
    }
  }
  .meta {
    margin-left: auto;
    font-size: 10.5px;
    color: var(--s-ink-2);
  }
  .track {
    position: relative;
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    margin-top: 10px;
  }
  .rail {
    position: absolute;
    left: calc(100% / 12);
    right: calc(100% / 12);
    top: 18px;
    height: 2px;
    background: #e2e8f0;
  }
  .rail span {
    display: block;
    height: 100%;
    background: var(--s-blue-2);
    box-shadow: 0 0 8px rgb(37 99 235 / 0.5);
  }
  .stage {
    position: relative;
    display: grid;
    justify-items: center;
    gap: 6px;
  }
  .node {
    display: grid;
    place-items: center;
    width: 38px;
    height: 38px;
    border-radius: 50%;
    background: white;
    border: 2px solid #cbd5e1;
    color: #94a3b8;
    transition:
      border-color 0.35s,
      color 0.35s,
      box-shadow 0.35s,
      transform 0.35s;
  }
  .on .node {
    border-color: var(--s-blue-2);
    color: var(--s-blue-2);
    box-shadow: 0 0 0 4px rgb(37 99 235 / 0.1);
  }
  .cur .node {
    transform: scale(1.12);
    box-shadow:
      0 0 0 5px rgb(37 99 235 / 0.16),
      0 0 18px rgb(37 99 235 / 0.35);
  }
  .lbl {
    font-size: 10.5px;
    color: var(--s-mut);
    white-space: nowrap;
  }
  .on .lbl {
    color: var(--s-ink);
  }
  .lbl b {
    font-family: var(--mono);
    font-size: 9.5px;
  }
  .ind {
    display: grid;
    grid-template-columns: 1.3fr 1fr;
    gap: 10px;
    min-height: 0;
  }
  .chart {
    display: flex;
    flex-direction: column;
    min-height: 0;
  }
  .chart header .tag {
    --c: #64748b;
  }
  svg {
    flex: 1;
    min-height: 40px;
    width: 100%;
    margin-top: 6px;
  }
  .grid {
    stroke: #eef2f7;
    stroke-width: 1;
    vector-effect: non-scaling-stroke;
  }
  .goal {
    stroke: #eab308;
    stroke-width: 1;
    vector-effect: non-scaling-stroke;
  }
  .col {
    fill: #3b82f6;
    opacity: 0.85;
  }
  .ln {
    fill: none;
    stroke: #ef4444;
    stroke-width: 1.6;
    stroke-dasharray: 1;
  }
  .pt {
    fill: #ef4444;
  }
  .months {
    display: flex;
    justify-content: space-between;
    padding: 2px 8px 0;
    font-size: 9px;
    color: var(--s-mut);
  }
  .sup ul {
    list-style: none;
    margin: 10px 0 0;
    padding: 0;
    display: grid;
    gap: 8px;
  }
  .sup li {
    display: grid;
    grid-template-columns: 74px 1fr;
    align-items: center;
    gap: 8px;
    font-size: 10.5px;
    color: var(--s-ink-2);
  }
  .hb {
    height: 9px;
    border-radius: 3px;
    background: #f1f5f9;
    overflow: hidden;
  }
  .hb i {
    display: block;
    height: 100%;
    border-radius: 3px;
  }
  .num {
    font-variant-numeric: tabular-nums;
  }

  @container suite (max-width: 860px) {
    .cards {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
    .card:nth-child(5) {
      display: none;
    }
  }
  @container suite (max-width: 560px) {
    .home {
      padding: 10px;
      gap: 8px;
      grid-template-rows: auto auto auto;
      align-content: start;
    }
    .cards {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .card:nth-child(n + 5) {
      display: none;
    }
    .row,
    .foot {
      display: none;
    }
    .meta {
      display: none;
    }
    .node {
      width: 30px;
      height: 30px;
    }
    .rail {
      top: 14px;
    }
    .lbl {
      font-size: 0;
    }
    .lbl b {
      font-size: 9.5px;
    }
    .stage.cur .lbl {
      font-size: 9.5px;
      position: absolute;
      top: 36px;
    }
    .stage.cur .lbl b {
      display: none;
    }
    .track {
      padding-bottom: 16px;
    }
    .ind {
      grid-template-columns: 1fr;
    }
    .sup {
      display: none;
    }
    svg {
      height: 90px;
      flex: none;
    }
  }
</style>
