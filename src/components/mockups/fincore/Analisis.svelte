<script lang="ts">
  /** Análisis vertical (gráficos agrupados 2024 vs. 2025) y variaciones horizontales. */
  import { verticalER, verticalBG, horizontal } from './data';
  import { span, ease, pct } from './util';

  let { local = 0 }: { local?: number } = $props();

  const charts = [
    { title: 'Estado de resultados como % de ventas netas', rows: verticalER, max: 80, ticks: [0, 20, 40, 60, 80] },
    { title: 'Estructura del balance como % del activo total', rows: verticalBG, max: 60, ticks: [0, 20, 40, 60] },
  ];
  const grow = (c: number, i: number) => ease(span(local, 0.06 + c * 0.22 + i * 0.04, 0.32 + c * 0.22 + i * 0.04));
  const chips = $derived(horizontal.map((_, i) => local > 0.58 + i * 0.05));
</script>

<div class="scr">
  <header class="head">
    <h2>6. Análisis horizontal y vertical</h2>
    <span class="sel">Año analizado <b>2025 vs. 2024</b></span>
  </header>

  <div class="charts">
    {#each charts as ch, c}
      <section class="card" aria-label={ch.title}>
        <h3>{ch.title}</h3>
        <p class="legend"><span class="sw a"></span>2024 <span class="sw b"></span>2025</p>
        <div class="plot">
          {#each ch.rows as r, i}
            {@const g = grow(c, i)}
            <div class="row">
              <span class="lbl">{r.name}</span>
              <div class="bars">
                <span class="bar a" style={`width:${(r.a / ch.max) * 100 * g}%`}><i style={`opacity:${g}`}>{pct(r.a)}</i></span>
                <span class="bar b" style={`width:${(r.b / ch.max) * 100 * g}%`}><i style={`opacity:${g}`}>{pct(r.b)}</i></span>
              </div>
            </div>
          {/each}
          <div class="axis" aria-hidden="true">
            <span></span>
            <div>
              {#each ch.ticks as t}
                <small style={`left:${(t / ch.max) * 100}%`}>{t.toFixed(1)} %</small>
              {/each}
            </div>
          </div>
        </div>
      </section>
    {/each}
  </div>

  <section class="hz" aria-label="Variación horizontal 2025 frente a 2024">
    <span class="t">Horizontal 2025 vs. 2024</span>
    {#each horizontal as h, i}
      <span class="chip" class:on={chips[i]} class:good={h.good} class:bad={!h.good}>{h.name} <b>{h.v}</b></span>
    {/each}
  </section>
</div>

<style>
  .scr {
    display: flex;
    flex-direction: column;
    gap: 8px;
    height: 100%;
    padding: 12px 16px;
    overflow: hidden;
  }
  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }
  h2 {
    margin: 0;
    font-size: 17px;
    font-weight: 600;
    white-space: nowrap;
  }
  .sel {
    padding: 4px 8px;
    border-radius: 6px;
    background: white;
    box-shadow: 0 0 0 1px #dfe6f1;
    font-size: 9.5px;
    color: var(--f-ink-2);
    white-space: nowrap;
  }
  .sel b {
    margin-left: 4px;
    color: var(--f-ink);
    font-weight: 500;
  }
  .charts {
    flex: 1;
    min-height: 0;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }
  .card {
    display: flex;
    flex-direction: column;
    min-height: 0;
    padding: 9px 12px 8px;
    border-radius: 10px;
    background: white;
    box-shadow: 0 0 0 1px #e4eaf3;
  }
  h3 {
    margin: 0;
    font-size: 10.5px;
    font-weight: 600;
  }
  .legend {
    display: flex;
    align-items: center;
    gap: 5px;
    margin: 4px 0 6px;
    font-size: 9px;
    color: var(--f-ink-2);
  }
  .sw {
    width: 8px;
    height: 8px;
    border-radius: 1px;
  }
  .sw.b {
    margin-left: 6px;
  }
  .a {
    --c: #1f5bd6;
  }
  .b {
    --c: #d08a1e;
  }
  .sw {
    background: var(--c);
  }
  .plot {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .row,
  .axis {
    display: grid;
    grid-template-columns: 34% minmax(0, 1fr);
    align-items: center;
    gap: 6px;
  }
  .lbl {
    font-size: 8.5px;
    color: var(--f-ink-2);
    text-align: right;
    line-height: 1.15;
  }
  .bars {
    display: grid;
    gap: 2px;
    background: repeating-linear-gradient(90deg, #eef2f8 0 1px, transparent 1px 25%);
  }
  .bar {
    position: relative;
    display: block;
    height: 7px;
    background: var(--c);
  }
  .bar i {
    position: absolute;
    left: calc(100% + 3px);
    top: 50%;
    transform: translateY(-50%);
    font-style: normal;
    font-size: 7.5px;
    color: var(--f-ink-2);
    white-space: nowrap;
  }
  .axis div {
    position: relative;
    height: 10px;
  }
  .axis small {
    position: absolute;
    top: 0;
    transform: translateX(-50%);
    font-size: 7.5px;
    color: var(--f-mut);
    white-space: nowrap;
  }
  .hz {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 5px;
  }
  .t {
    font-size: 9.5px;
    font-weight: 600;
    margin-right: 4px;
  }
  .chip {
    padding: 3px 8px;
    border-radius: 99px;
    background: white;
    box-shadow: 0 0 0 1px #e4eaf3;
    font-size: 9px;
    color: var(--f-ink-2);
    opacity: 0;
    transform: translateY(4px);
    transition:
      opacity 0.4s,
      transform 0.4s;
  }
  .chip.on {
    opacity: 1;
    transform: none;
  }
  .chip.good b {
    color: #2e7d32;
  }
  .chip.bad b {
    color: #c0392b;
  }
  @container fincore (max-width: 820px) {
    .sel {
      display: none;
    }
  }
  @container fincore (max-width: 700px) {
    .scr {
      padding: 12px;
      overflow-y: auto;
    }
    h2 {
      white-space: normal;
      font-size: 15px;
    }
    .charts {
      flex: none;
      grid-template-columns: minmax(0, 1fr);
    }
    .card {
      min-height: 200px;
    }
  }
</style>
