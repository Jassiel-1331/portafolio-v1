<script lang="ts">
  /**
   * Flujo de efectivo en cascada: inicial + operación + inversión + financiamiento = final,
   * que coincide con el efectivo del balance. A la derecha, la sensibilidad sobre las ventas.
   */
  import { flujo, escenario } from './data';
  import { span, ease, money, pct, dec } from './util';

  let { local }: { local: number } = $props();

  let manual = $state<number | null>(null);
  // Sin intervención, el factor se pasea de 1,00 a 1,10 y vuelve, para mostrar el efecto.
  const auto = $derived(1 + 0.1 * Math.sin(Math.PI * span(local, 0.62, 1)));
  const f = $derived(manual ?? Math.round(auto * 100) / 100);
  const e = $derived(escenario(f));
  const base = escenario(1);

  const W = 420;
  const H = 210;
  const top = 18;
  const bottom = 186;
  const MAX = 160_000;
  const y = (v: number) => bottom - ((bottom - top) * v) / MAX;

  const steps = $derived.by(() => {
    const ops = [
      { k: 'Inicial', v: flujo.inicial, kind: 'total' },
      { k: 'Operación', v: e.operacion, kind: 'delta' },
      { k: 'Inversión', v: flujo.inversion, kind: 'delta' },
      { k: 'Financiamiento', v: flujo.financiamiento, kind: 'delta' },
      { k: 'Final', v: e.final, kind: 'total' },
    ];
    let run = 0;
    return ops.map((o, i) => {
      const t = ease(span(local, 0.05 + i * 0.1, 0.22 + i * 0.1));
      let from: number;
      let to: number;
      if (o.kind === 'total') {
        from = 0;
        to = o.v;
        run = o.v;
      } else {
        from = run;
        to = run + o.v;
        run = to;
      }
      const shown = from + (to - from) * t;
      return { ...o, from, to, shown, t, x: 44 + i * 75 };
    });
  });
  const cuadra = $derived(local > 0.6);
</script>

<div class="scr">
  <header class="hd">
    <div>
      <p class="eye">Estados financieros</p>
      <h4>Flujo de efectivo</h4>
    </div>
    <span class="meta">Método indirecto · 2026</span>
  </header>

  <div class="body">
    <figure class="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Cascada del flujo de efectivo">
        {#each [0, 40_000, 80_000, 120_000, 160_000] as g}
          <line x1="34" x2={W - 6} y1={y(g)} y2={y(g)} class="grid" />
          <text x="30" y={y(g) + 3} class="ax">{g / 1000}k</text>
        {/each}
        {#each steps as s, i}
          {#if i > 0 && s.t > 0}
            <line x1={steps[i - 1].x + 48} x2={s.x} y1={y(s.from)} y2={y(s.from)} class="link" />
          {/if}
          <rect
            x={s.x}
            width="48"
            y={y(Math.max(s.from, s.shown))}
            height={Math.abs(y(s.from) - y(s.shown))}
            rx="4"
            class:total={s.kind === 'total'}
            class:pos={s.kind === 'delta' && s.v >= 0}
            class:neg={s.kind === 'delta' && s.v < 0}
          />
          <text x={s.x + 24} y={y(Math.max(s.from, s.to)) - 5} class="val" style={`opacity:${s.t}`}>
            {s.kind === 'delta' && s.v > 0 ? '+' : ''}{(s.v / 1000).toFixed(1).replace('.', ',')}k
          </text>
          <text x={s.x + 24} y={H - 6} class="lbl">{s.k}</text>
        {/each}
      </svg>
      <figcaption class:ok={cuadra}>
        {#if cuadra}✓{/if} Efectivo final {money(e.final)}{f === 1 ? ' = efectivo del balance general' : ''}
      </figcaption>
    </figure>

    <aside class="sens">
      <p class="eye">Sensibilidad</p>
      <label class="sl">
        <span>Factor de ventas <b class="num">{dec(f)}</b></span>
        <input
          type="range"
          min="0.8"
          max="1.2"
          step="0.01"
          value={f}
          oninput={(ev) => (manual = Number((ev.currentTarget as HTMLInputElement).value))}
        />
        <small>{f === 1 ? 'Escenario base: idéntico a los estados' : f > 1 ? 'Ventas por encima del base' : 'Ventas por debajo del base'}</small>
      </label>
      <dl>
        <div><dt>Ventas</dt><dd class="num">{money(e.ventas)}</dd></div>
        <div>
          <dt>Utilidad neta</dt>
          <dd class="num" class:up={e.neta > base.neta + 1} class:down={e.neta < base.neta - 1}>{money(e.neta)}</dd>
        </div>
        <div><dt>Margen neto</dt><dd class="num">{pct(e.margen)}</dd></div>
        <div><dt>ROE</dt><dd class="num">{pct(e.roe)}</dd></div>
      </dl>
      {#if manual !== null}
        <button class="reset" onclick={() => (manual = 1)}>Volver a 1,00</button>
      {/if}
    </aside>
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
  .body {
    display: grid;
    grid-template-columns: minmax(0, 1.7fr) minmax(0, 1fr);
    gap: 12px;
    flex: 1;
    min-height: 0;
  }
  .chart,
  .sens {
    margin: 0;
    padding: 10px 12px;
    border-radius: 10px;
    background: white;
    box-shadow: 0 1px 2px rgb(15 27 51 / 0.06);
    min-height: 0;
  }
  .chart {
    display: flex;
    flex-direction: column;
  }
  svg {
    width: 100%;
    flex: 1;
    min-height: 0;
  }
  .grid {
    stroke: #eef2f8;
  }
  .ax {
    font: 8px var(--mono);
    fill: var(--f-mut);
    text-anchor: end;
  }
  rect.total {
    fill: var(--f-blue);
  }
  rect.pos {
    fill: var(--f-green);
  }
  rect.neg {
    fill: #ef4444;
  }
  .link {
    stroke: #94a3b8;
    stroke-dasharray: 3 3;
  }
  .val {
    font: 600 9.5px var(--sans);
    fill: var(--f-ink);
    text-anchor: middle;
  }
  .lbl {
    font: 9px var(--sans);
    fill: var(--f-ink-2);
    text-anchor: middle;
  }
  figcaption {
    font-size: 10.5px;
    color: var(--f-ink-2);
  }
  figcaption.ok {
    color: var(--f-green);
    font-weight: 600;
  }
  .sens {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .sl {
    display: grid;
    gap: 4px;
    font-size: 11px;
    color: var(--f-ink);
  }
  .sl span {
    display: flex;
    justify-content: space-between;
  }
  .sl small {
    font-size: 9.5px;
    color: var(--f-mut);
  }
  input[type='range'] {
    width: 100%;
    accent-color: var(--f-blue);
  }
  dl {
    display: grid;
    gap: 4px;
    margin: 0;
  }
  dl div {
    display: flex;
    justify-content: space-between;
    padding: 4px 0;
    border-top: 1px solid var(--f-line);
    font-size: 10.5px;
  }
  dt {
    color: var(--f-ink-2);
  }
  dd {
    margin: 0;
    font-weight: 600;
    color: var(--f-ink);
  }
  dd.up {
    color: var(--f-green);
  }
  dd.down {
    color: #dc2626;
  }
  .num {
    font-variant-numeric: tabular-nums;
  }
  .reset {
    align-self: flex-start;
    padding: 4px 9px;
    border: 1px solid var(--f-line);
    border-radius: 6px;
    background: white;
    color: var(--f-blue);
    font: 500 10.5px var(--sans);
    cursor: pointer;
  }
  button:focus-visible,
  input:focus-visible {
    outline: 2px solid var(--f-blue);
    outline-offset: 1px;
  }
  @container fincore (max-width: 700px) {
    .body {
      grid-template-columns: 1fr;
      grid-template-rows: minmax(0, 1fr) auto;
      gap: 8px;
    }
    .meta {
      display: none;
    }
    .scr {
      padding: 12px;
    }
    dl div:nth-child(n + 3) {
      display: none;
    }
  }
</style>
