<script lang="ts">
  /** Razones financieras: cada medidor sube su aguja hasta el valor y dice qué significa. */
  import { razones } from './data';
  import { span, ease, dec } from './util';

  let { local }: { local: number } = $props();

  let foco = $state<number | null>(null);
  const R = 30;
  const cx = 40;
  const cy = 38;
  // Punto sobre el semicírculo para una fracción 0..1 (izquierda a derecha).
  const at = (f: number, r = R) => {
    const ang = Math.PI * (1 - f);
    return { x: cx + r * Math.cos(ang), y: cy - r * Math.sin(ang) };
  };
  const arc = (f0: number, f1: number) => {
    const a = at(f0);
    const b = at(f1);
    return `M${a.x} ${a.y} A${R} ${R} 0 0 1 ${b.x} ${b.y}`;
  };
  const frac = (v: number, min: number, max: number) => Math.min(1, Math.max(0, (v - min) / (max - min)));
</script>

<div class="scr">
  <header class="hd">
    <div>
      <p class="eye">Indicadores</p>
      <h4>Razones financieras</h4>
    </div>
    <span class="meta">Calculadas sobre el balance y los resultados de 2026</span>
  </header>

  <div class="grid">
    {#each razones as r, i}
      {@const t = ease(span(local, 0.05 + i * 0.09, 0.4 + i * 0.09))}
      {@const f = frac(r.v, r.min, r.max) * t}
      {@const n = at(f, R - 7)}
      <button
        class="card"
        class:on={foco === i}
        onpointerenter={() => (foco = i)}
        onpointerleave={() => (foco = null)}
        onfocus={() => (foco = i)}
        onblur={() => (foco = null)}
        style={`opacity:${0.35 + 0.65 * t}`}
      >
        <span class="k">{r.k}</span>
        <svg viewBox="0 0 80 44" aria-hidden="true">
          <path d={arc(0, 1)} class="trk" />
          <path d={arc(frac(r.bueno[0], r.min, r.max), frac(r.bueno[1], r.min, r.max))} class="zone" />
          <path d={arc(0, Math.max(0.001, f))} class="val" />
          <line x1={cx} y1={cy} x2={n.x} y2={n.y} class="needle" />
          <circle cx={cx} cy={cy} r="3" class="hub" />
        </svg>
        <b class="v num">{r.unit === 'x' ? dec(r.v * t) : `${dec(r.v * t)} %`}</b>
        <span class="nota">{r.nota}</span>
      </button>
    {/each}
  </div>
</div>

<style>
  .scr {
    display: flex;
    flex-direction: column;
    gap: 10px;
    height: 100%;
    padding: 14px 18px;
    overflow: hidden;
  }
  .hd {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 10px;
  }
  .eye {
    margin: 0;
    font-family: var(--mono);
    font-size: 9px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--f-blue);
  }
  h4 {
    margin: 2px 0 0;
    font-family: var(--serif);
    font-weight: 500;
    font-size: 20px;
    color: var(--f-ink);
  }
  .meta {
    font-size: 10.5px;
    color: var(--f-mut);
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px;
    flex: 1;
    min-height: 0;
  }
  .card {
    display: grid;
    grid-template-rows: auto auto auto 1fr;
    justify-items: center;
    gap: 2px;
    padding: 10px 10px 8px;
    border: 1px solid transparent;
    border-radius: 10px;
    background: white;
    box-shadow: 0 1px 2px rgb(15 27 51 / 0.06);
    font: inherit;
    color: var(--f-ink);
    text-align: center;
    cursor: default;
    transition:
      border-color 0.25s,
      box-shadow 0.25s,
      transform 0.25s;
  }
  .card.on {
    border-color: rgb(31 95 208 / 0.35);
    box-shadow: 0 8px 20px -10px rgb(31 95 208 / 0.45);
    transform: translateY(-2px);
  }
  .k {
    font-size: 11px;
    font-weight: 600;
  }
  svg {
    width: min(110px, 80%);
    overflow: visible;
  }
  .trk,
  .zone,
  .val {
    fill: none;
    stroke-width: 6;
    stroke-linecap: round;
  }
  .trk {
    stroke: #e8eef7;
  }
  .zone {
    stroke: #bbf7d0;
  }
  .val {
    stroke: var(--f-blue);
    stroke-width: 3;
  }
  .needle {
    stroke: var(--f-ink);
    stroke-width: 2;
    stroke-linecap: round;
  }
  .hub {
    fill: var(--f-ink);
  }
  .v {
    font-size: 17px;
    font-weight: 700;
  }
  .num {
    font-variant-numeric: tabular-nums;
  }
  .nota {
    font-size: 9.5px;
    line-height: 1.35;
    color: var(--f-ink-2);
  }
  button:focus-visible {
    outline: 2px solid var(--f-blue);
    outline-offset: 1px;
  }
  @container fincore (max-width: 700px) {
    .grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px;
    }
    .meta {
      display: none;
    }
    .scr {
      padding: 12px;
    }
    .nota {
      display: none;
    }
    .card {
      padding: 8px 6px;
    }
    svg {
      width: 72px;
    }
  }
</style>
