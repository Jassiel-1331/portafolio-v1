<script lang="ts">
  import Icon from './Icon.svelte';
  import { activo, monthly } from './data';
  import { span, ease, money } from './util';

  let { local }: { local: number } = $props();

  const W = 420;
  const H = 150;
  const x = (m: number) => 24 + (m / activo.months) * (W - 40);
  const y = (v: number) => 12 + (1 - v / activo.original) * (H - 34);
  const book = (m: number) => activo.original - monthly * m;
  const full = `M${x(0)} ${y(book(0))} L${x(activo.months)} ${y(book(activo.months))}`;
  const draw = $derived(ease(span(local, 0.05, 0.45)));
  // El cursor avanza mes a mes hasta el mes actual.
  const m = $derived(Math.max(1, Math.round(1 + (activo.elapsed - 1) * ease(span(local, 0.4, 0.9)))));
  const rows = $derived(Array.from({ length: 4 }, (_, i) => m - 3 + i).filter((r) => r >= 1));
</script>

<div class="dep">
  <header class="head">
    <span class="hic"><Icon name="trend" size={17} /></span>
    <div>
      <h4>Depreciación mensual</h4>
      <p>{activo.name} · línea recta a {activo.months} meses</p>
    </div>
    <span class="chip">Mes <b class="num">{m}</b> de {activo.months}</span>
  </header>

  <div class="grid">
    <section class="panel chart">
      <header><b>Valor en libros</b><span class="leg"><i class="l1"></i>Proyección <i class="l2"></i>Registrado</span></header>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
        {#each [0.25, 0.5, 0.75, 1] as g}
          <line x1="24" x2={W - 16} y1={y(activo.original * g)} y2={y(activo.original * g)} class="gl" />
        {/each}
        <path d={full} pathLength="1" class="proj" style={`stroke-dashoffset:${1 - draw}`} />
        <path d={`M${x(0)} ${y(book(0))} L${x(m)} ${y(book(m))} L${x(m)} ${H - 22} L${x(0)} ${H - 22}Z`} class="area" style={`opacity:${draw}`} />
        <path d={`M${x(0)} ${y(book(0))} L${x(m)} ${y(book(m))}`} class="real" style={`opacity:${draw}`} />
        <line x1={x(m)} x2={x(m)} y1="8" y2={H - 22} class="cur" style={`opacity:${draw}`} />
        <circle cx={x(m)} cy={y(book(m))} r="4" class="dot" style={`opacity:${draw}`} />
        {#each [0, 12, 24, 36, 48, 60] as t}
          <text x={x(t)} y={H - 6} class="tx">{t}</text>
        {/each}
      </svg>
    </section>

    <section class="panel side">
      <article><span>Cuota mensual</span><b class="num">{money(monthly)}</b></article>
      <article><span>Acumulada</span><b class="num">{money(monthly * m)}</b></article>
      <article class="hi"><span>Valor en libros</span><b class="num">{money(book(m))}</b></article>
    </section>
  </div>

  <section class="panel table">
    <div class="tr th"><span>Mes</span><span>Cuota</span><span>Acumulada</span><span>Valor en libros</span><span>Asiento</span></div>
    {#each rows as r (r)}
      <div class="tr" class:now={r === m}>
        <span class="num">{String(r).padStart(2, '0')}/60</span>
        <span class="num">{money(monthly)}</span>
        <span class="num">{money(monthly * r)}</span>
        <span class="num">{money(book(r))}</span>
        <span><em>{r === m ? 'Pendiente' : 'Contabilizado'}</em></span>
      </div>
    {/each}
  </section>
</div>

<style>
  .dep {
    height: 100%;
    overflow: hidden;
    padding: 12px 14px;
    display: grid;
    grid-template-rows: auto minmax(0, 1fr) auto;
    gap: 10px;
  }
  .head {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .hic {
    display: grid;
    place-items: center;
    width: 34px;
    height: 34px;
    border-radius: 10px;
    background: #f3e8ff;
    color: #9333ea;
  }
  h4 {
    margin: 0;
    font-size: 15px;
    font-weight: 600;
    color: var(--s-ink);
  }
  .head p {
    margin: 0;
    font-size: 11px;
    color: var(--s-ink-2);
  }
  .chip {
    margin-left: auto;
    padding: 4px 10px;
    border-radius: 99px;
    background: #eff6ff;
    color: var(--s-blue-2);
    font-size: 11px;
    white-space: nowrap;
  }
  .grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 190px;
    gap: 10px;
    min-height: 0;
  }
  .panel {
    background: var(--s-card);
    border: 1px solid var(--s-line);
    border-radius: 12px;
  }
  .chart {
    display: flex;
    flex-direction: column;
    padding: 10px 12px 6px;
    min-height: 0;
    overflow: hidden;
  }
  .chart header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 12px;
    color: var(--s-ink);
  }
  .leg {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 10px;
    color: var(--s-mut);
  }
  .leg i {
    width: 10px;
    height: 2px;
    margin-left: 6px;
  }
  .l1 {
    background: #94a3b8;
  }
  .l2 {
    background: #9333ea;
  }
  svg {
    flex: 1;
    width: 100%;
    min-height: 60px;
  }
  .gl {
    stroke: #eef2f7;
    vector-effect: non-scaling-stroke;
  }
  .proj {
    fill: none;
    stroke: #94a3b8;
    stroke-width: 1.4;
    stroke-dasharray: 1;
  }
  .area {
    fill: rgb(147 51 234 / 0.08);
  }
  .real {
    fill: none;
    stroke: #9333ea;
    stroke-width: 2.4;
    vector-effect: non-scaling-stroke;
  }
  .cur {
    stroke: #c4b5fd;
    stroke-dasharray: 3 3;
    vector-effect: non-scaling-stroke;
  }
  .dot {
    fill: #9333ea;
    stroke: white;
    stroke-width: 2;
  }
  .tx {
    font-size: 9px;
    fill: #94a3b8;
    text-anchor: middle;
  }
  .side {
    display: grid;
    gap: 6px;
    padding: 8px;
    align-content: start;
  }
  .side article {
    display: grid;
    gap: 2px;
    padding: 8px 10px;
    border-radius: 9px;
    background: #f8fafc;
  }
  .side span {
    font-size: 10px;
    color: var(--s-mut);
  }
  .side b {
    font-size: 14px;
    font-weight: 600;
    color: var(--s-ink);
  }
  .side .hi {
    background: #f0fdf4;
  }
  .side .hi b {
    color: #15803d;
  }
  .table {
    overflow: hidden;
    font-size: 10.5px;
  }
  .tr {
    display: grid;
    grid-template-columns: 60px repeat(3, minmax(0, 1fr)) 96px;
    align-items: center;
    gap: 6px;
    height: 26px;
    padding: 0 12px;
    border-top: 1px solid #f1f5f9;
    color: var(--s-ink);
    animation: in 0.45s ease-out;
  }
  @keyframes in {
    from {
      opacity: 0;
      transform: translateY(6px);
    }
  }
  .th {
    border-top: 0;
    background: #f8fafc;
    font-size: 9px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--s-ink-2);
    animation: none;
  }
  .tr.now {
    background: #faf5ff;
    box-shadow: inset 3px 0 0 #9333ea;
  }
  em {
    font-style: normal;
    padding: 1px 7px;
    border-radius: 99px;
    background: #f0fdf4;
    color: #15803d;
    font-size: 9.5px;
  }
  .now em {
    background: #fef3c7;
    color: #b45309;
  }
  .num {
    font-variant-numeric: tabular-nums;
  }
  @container suite (max-width: 560px) {
    .dep {
      padding: 10px;
      gap: 8px;
    }
    .head p {
      display: none;
    }
    .grid {
      grid-template-columns: 1fr;
      grid-template-rows: 150px auto;
    }
    .side {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
    .side b {
      font-size: 10.5px;
      white-space: nowrap;
    }
    .side article {
      padding: 7px 8px;
    }
    .tr {
      grid-template-columns: 48px repeat(2, minmax(0, 1fr));
    }
    .tr > :nth-child(2),
    .tr > :nth-child(5) {
      display: none;
    }
    .leg {
      display: none;
    }
  }
</style>
