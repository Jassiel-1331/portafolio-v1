<script lang="ts">
  /** Estado de flujo de efectivo 2025: tarjetas, cascada de caja y método indirecto. */
  import { flujoKpis, flujoLibre, cascada, operacion, operacionTotal } from './data';
  import { span, ease, acc } from './util';

  let { local = 0 }: { local?: number } = $props();

  const kpi = (i: number) => ease(span(local, 0.04 + i * 0.06, 0.34 + i * 0.06));
  const libre = $derived(ease(span(local, 0.3, 0.55)));

  // Cascada: escala sobre el máximo acumulado de la serie.
  const steps = (() => {
    let run = 0;
    return cascada.map((c) => {
      const from = c.total ? 0 : run;
      const to = c.total ? c.v : run + c.v;
      run = to;
      return { ...c, lo: Math.min(from, to), hi: Math.max(from, to), end: to };
    });
  })();
  const top = Math.max(...steps.map((s) => s.hi)) * 1.1;
  const bot = Math.min(0, ...steps.map((s) => s.lo)) * 1.1;
  const W = 300;
  const H = 120;
  const bw = W / steps.length;
  const y = (v: number) => ((top - v) / (top - bot)) * H;
  const bar = (i: number) => ease(span(local, 0.18 + i * 0.1, 0.36 + i * 0.1));
  const concilia = $derived(local > 0.72);
  const k = (v: number) => (v < 0 ? `(${(-v / 1000).toFixed(1)}k)` : `${(v / 1000).toFixed(1)}k`);
  const rows = (i: number) => local > 0.4 + i * 0.05;
</script>

<div class="scr">
  <header class="head">
    <h2>4. Estado de flujo de efectivo</h2>
    <span class="sel">Año <b>2025</b> · método indirecto</span>
  </header>

  <div class="kpis">
    {#each flujoKpis as k, i}
      {@const t = kpi(i)}
      <article class="kpi" class:neg={k.v < 0} style={`opacity:${0.25 + t * 0.75}`}>
        <span class="lb">{k.label}</span>
        <b>{acc(k.v * t)}</b>
        {#if k.foot}<small>{k.foot}</small>{/if}
      </article>
    {/each}
    <article class="kpi libre" style={`opacity:${0.25 + libre * 0.75}`}>
      <span class="lb">Flujo de efectivo libre</span>
      <b>{acc(flujoLibre * libre)}</b>
      <small>Operación − inversión</small>
    </article>
  </div>

  <div class="body">
    <section class="card wf" aria-label="Cascada de caja y bancos 2025">
      <h3>Caja y bancos 2025 <span class="badge" class:on={concilia}>✓ CONCILIA</span></h3>
      <div class="scroll">
        <svg viewBox={`0 -14 ${W} ${H + 40}`} role="img" aria-label="De 437,250.00 a 337,750.00 de caja final">
          <line x1="0" x2={W} y1={y(0)} y2={y(0)} class="base" />
          {#each steps as s, i}
            {@const g = bar(i)}
            {@const h = (y(s.lo) - y(s.hi)) * g}
            {@const x = i * bw + bw * 0.18}
            <rect
              {x}
              y={s.total || s.v > 0 ? y(s.lo) - h : y(s.hi)}
              width={bw * 0.64}
              height={Math.max(0, h)}
              rx="2"
              class={s.total ? 'tot' : s.v < 0 ? 'down' : 'up'}
            />
            {#if i < steps.length - 1}
              <line x1={x + bw * 0.64} x2={x + bw} y1={y(s.end)} y2={y(s.end)} class="link" style={`opacity:${bar(i + 1)}`} />
            {/if}
            <text x={x + bw * 0.32} y={y(s.hi) - 4} class="val" style={`opacity:${g}`}>{k(s.v)}</text>
            <text x={x + bw * 0.32} y={H + 12} class="lbl">{s.label}</text>
          {/each}
        </svg>
      </div>
    </section>

    <section class="card op" aria-label="Actividades de operación, método indirecto">
      <h3>Actividades de operación</h3>
      <div class="scroll">
        <table>
          <thead><tr><th>Concepto</th><th>2025</th><th>2024</th></tr></thead>
          <tbody>
            {#each operacion as r, i}
              <tr class:on={rows(i)}>
                <td>{r.name}</td>
                <td class:neg={r.a < 0}>{acc(r.a)}</td>
                <td class:neg={r.b < 0}>{acc(r.b)}</td>
              </tr>
            {/each}
            <tr class="tot" class:on={rows(operacion.length)}>
              <td>Flujo de operación</td>
              <td>{acc(operacionTotal.a)}</td>
              <td>{acc(operacionTotal.b)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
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
    color: var(--f-ink);
    font-weight: 500;
  }
  .kpis {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 6px;
  }
  .kpi {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
    padding: 7px 9px;
    border-radius: 9px;
    background: white;
    box-shadow: 0 0 0 1px #e4eaf3;
  }
  .lb {
    font-size: 8.5px;
    color: var(--f-ink-2);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .kpi b {
    font-size: 12.5px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .kpi.neg b {
    color: #c0392b;
  }
  .kpi small {
    font-size: 7.5px;
    color: var(--f-mut);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .kpi.libre {
    background: linear-gradient(135deg, #1f5bd6, #173f9e);
    box-shadow: none;
    color: white;
  }
  .kpi.libre .lb,
  .kpi.libre small {
    color: #d6e2fb;
  }
  .kpi.libre b {
    color: white;
  }
  .body {
    flex: 1;
    min-height: 0;
    display: grid;
    grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
    gap: 8px;
  }
  .card {
    display: flex;
    flex-direction: column;
    min-height: 0;
    min-width: 0;
    padding: 9px 12px 8px;
    border-radius: 10px;
    background: white;
    box-shadow: 0 0 0 1px #e4eaf3;
  }
  h3 {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    margin: 0 0 6px;
    font-size: 10.5px;
    font-weight: 600;
  }
  .badge {
    padding: 2px 7px;
    border-radius: 99px;
    background: #e7f4e8;
    color: #2e7d32;
    font-size: 8.5px;
    font-weight: 700;
    letter-spacing: 0.03em;
    opacity: 0;
    transform: scale(0.85);
    transition:
      opacity 0.35s,
      transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  .badge.on {
    opacity: 1;
    transform: none;
  }
  .scroll {
    flex: 1;
    min-height: 0;
    overflow: auto;
  }
  svg {
    display: block;
    width: 100%;
    height: 100%;
    min-width: 280px;
    overflow: visible;
  }
  .base {
    stroke: #dfe6f1;
  }
  .link {
    stroke: #9aa8bf;
    stroke-dasharray: 2 2;
  }
  rect.tot {
    fill: #1f5bd6;
  }
  rect.up {
    fill: #2e7d32;
  }
  rect.down {
    fill: #c0392b;
  }
  text {
    text-anchor: middle;
    font-family: var(--sans);
  }
  .val {
    font-size: 7.5px;
    fill: #4a5873;
    font-variant-numeric: tabular-nums;
  }
  .lbl {
    font-size: 7px;
    fill: #8a97ad;
  }
  table {
    width: 100%;
    min-width: 260px;
    border-collapse: collapse;
    font-size: 9px;
    font-variant-numeric: tabular-nums;
  }
  th {
    position: sticky;
    top: 0;
    padding: 4px 6px;
    background: #f5f8fc;
    color: var(--f-ink-2);
    font-weight: 600;
    text-align: right;
  }
  th:first-child,
  td:first-child {
    text-align: left;
  }
  td {
    padding: 4px 6px;
    border-bottom: 1px solid #eef2f8;
    text-align: right;
    white-space: nowrap;
  }
  td.neg {
    color: #c0392b;
  }
  tbody tr {
    opacity: 0.15;
    transition: opacity 0.4s;
  }
  tbody tr.on {
    opacity: 1;
  }
  tr.tot td {
    border-bottom: 0;
    border-top: 1px solid #c9d5e8;
    font-weight: 600;
    color: var(--f-ink);
  }
  @container fincore (max-width: 820px) {
    .sel {
      display: none;
    }
    .kpis {
      grid-template-columns: repeat(3, minmax(0, 1fr));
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
    .kpis {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .kpi.libre {
      grid-column: 1 / -1;
    }
    .body {
      flex: none;
      grid-template-columns: minmax(0, 1fr);
    }
    .wf {
      height: 190px;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .badge,
    tbody tr {
      transition: none;
    }
  }
</style>
