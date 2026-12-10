<script lang="ts">
  import BrowserFrame from './BrowserFrame.svelte';
  import { panelProgress, span } from '../../lib/progress.svelte';

  // Serie de ejemplo (índice, no cifras oficiales) para ilustrar el flujo datos → modelo → respuesta.
  const serie = [42, 45, 47, 52, 55, 58, 49, 56, 61, 64, 66];
  const years = ['2014', '', '', '', '', '2019', '', '', '', '', '2024'];
  const W = 520;
  const H = 180;
  const max = 72;
  const min = 36;
  const pts = serie.map((v, i) => [(i / (serie.length - 1)) * W, H - ((v - min) / (max - min)) * H] as const);
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');

  const progress = panelProgress('datos');
  const p = $derived(progress.value);
  const draw = $derived(span(p, 0.05, 0.5));
  const answer =
    'Según la serie cargada, el índice cae en 2020 y supera el nivel de 2019 en 2022, dos años después. Fuente: INEC, tabla de actividad.';
  const typed = $derived(answer.slice(0, Math.round(span(p, 0.55, 0.95) * answer.length)));

  let hover = $state<number | null>(null);
  let svg: SVGSVGElement;
  function move(e: PointerEvent) {
    const r = svg.getBoundingClientRect();
    const i = Math.round(((e.clientX - r.left) / r.width) * (serie.length - 1));
    hover = Math.max(0, Math.min(serie.length - 1, i));
  }
</script>

<BrowserFrame url="localhost:8501 · Panamá Económico">
  <div class="body">
    <div class="chart">
      <p class="hud">Índice de actividad · datos de ejemplo</p>
      <svg
        bind:this={svg}
        viewBox={`0 -10 ${W} ${H + 20}`}
        onpointermove={move}
        onpointerleave={() => (hover = null)}
        role="img"
        aria-label="Serie de ejemplo con una caída en 2020 y recuperación posterior"
      >
        <path {d} pathLength="1" style={`stroke-dashoffset:${1 - draw}`} />
        {#if hover !== null && draw > 0.98}
          <line x1={pts[hover][0]} x2={pts[hover][0]} y1="-10" y2={H + 10} />
          <circle cx={pts[hover][0]} cy={pts[hover][1]} r="4" />
        {/if}
      </svg>
      <div class="years hud">
        {#each years as y}<span>{y}</span>{/each}
      </div>
      <p class="hud val">
        {#if hover !== null}{2014 + hover} · índice {serie[hover]}{:else}&nbsp;{/if}
      </p>
    </div>

    <div class="chat">
      <p class="q">¿Cuánto tardó en recuperarse la actividad después de 2020?</p>
      <p class="a" class:on={typed.length > 0}>
        {typed}<span class="caret" class:hide={typed.length === answer.length}></span>
      </p>
      <p class="hud">RAG local con Ollama · responde citando la fuente</p>
    </div>
  </div>
</BrowserFrame>

<style>
  .body {
    display: grid;
    grid-template-columns: 1.3fr 1fr;
    gap: 20px;
    padding: 18px;
    height: clamp(320px, 42vh, 390px);
  }
  .hud {
    margin: 0;
  }
  .chart {
    display: grid;
    grid-template-rows: auto 1fr auto auto;
    gap: 8px;
  }
  svg {
    width: 100%;
    height: 100%;
    overflow: visible;
    cursor: crosshair;
  }
  path {
    fill: none;
    stroke: var(--ice);
    stroke-width: 2;
    vector-effect: non-scaling-stroke;
    stroke-dasharray: 1;
  }
  line {
    stroke: rgb(236 235 230 / 0.25);
    vector-effect: non-scaling-stroke;
  }
  circle {
    fill: var(--bg);
    stroke: var(--ice);
    stroke-width: 2;
    vector-effect: non-scaling-stroke;
  }
  .years {
    display: flex;
    justify-content: space-between;
  }
  .val {
    color: var(--ink-2);
  }
  .chat {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding-left: 20px;
    border-left: 1px solid var(--line);
    font-size: 13px;
  }
  .chat p {
    margin: 0;
  }
  .q {
    align-self: flex-end;
    max-width: 90%;
    padding: 10px 12px;
    border-radius: 12px 12px 2px 12px;
    background: #1a2230;
  }
  .a {
    max-width: 95%;
    min-height: 4.8em;
    padding: 10px 12px;
    border-radius: 12px 12px 12px 2px;
    background: #16191d;
    color: var(--ink-2);
    opacity: 0;
    transition: opacity 0.3s;
  }
  .a.on {
    opacity: 1;
  }
  .caret {
    display: inline-block;
    width: 7px;
    height: 1em;
    margin-left: 2px;
    vertical-align: -2px;
    background: var(--ice);
    animation: blink 1s steps(1) infinite;
  }
  .caret.hide {
    display: none;
  }
  @keyframes blink {
    50% {
      opacity: 0;
    }
  }
  .chat .hud {
    margin-top: auto;
  }

  @media (max-width: 640px) {
    .body {
      grid-template-columns: 1fr;
      height: auto;
    }
    .chart {
      height: 220px;
    }
    .chat {
      padding-left: 0;
      border-left: 0;
    }
  }
</style>
