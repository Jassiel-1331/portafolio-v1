<script lang="ts">
  import { Tween } from 'svelte/motion';
  import { cubicOut } from 'svelte/easing';
  import { span } from '../../../lib/progress.svelte';
  import { aging, money0, months, pct } from './data';

  interface Props {
    local: number;
  }
  let { local }: Props = $props();

  let sel = $state(months.length - 1);
  let hover = $state<number | null>(null);
  const focusM = $derived(hover ?? sel);

  const ease = (t: number) => 1 - (1 - t) ** 3;
  const count = $derived(ease(span(local, 0.02, 0.45)));
  const grow = $derived(span(local, 0.08, 0.62));
  const fill = $derived(ease(span(local, 0.4, 0.85)));

  const m = $derived(months[sel]);
  const prev = $derived(months[Math.max(0, sel - 1)]);
  const marginOf = (x: { inc: number; exp: number }) => (x.inc - x.exp) / x.inc;
  const inc = Tween.of(() => m.inc, { duration: 600, easing: cubicOut });
  const mar = Tween.of(() => marginOf(m), { duration: 600, easing: cubicOut });
  const incDelta = $derived(sel === 0 ? null : (m.inc - prev.inc) / prev.inc);
  const marDelta = $derived(sel === 0 ? null : (marginOf(m) - marginOf(prev)) * 100);

  const receivable = aging.reduce((s, a) => s + a.amount, 0);
  const docs = aging.reduce((s, a) => s + a.docs, 0);
  const MAX = 100000;
  const k = (v: number) => `${new Intl.NumberFormat('es-PA', { maximumFractionDigits: 1 }).format(v / 1000)} k`;
  const signed = (v: number, unit: string) =>
    `${v >= 0 ? '+' : '−'}${new Intl.NumberFormat('es-PA', { maximumFractionDigits: 1 }).format(Math.abs(v))}${unit}`;
</script>

<div class="fin">
  <header class="head">
    <div>
      <h4>Resumen financiero</h4>
      <p class="sub">Haz clic en un mes para ver sus indicadores</p>
    </div>
  </header>

  <div class="kpis">
    <div class="kpi">
      <p class="k-lbl"><span class="long">Ingresos de {m.name}</span><span class="short">Ingresos · {m.m}</span></p>
      <p class="k-val num">{money0.format(inc.current * count)}</p>
      {#if incDelta !== null}
        <p class="k-d num" class:neg={incDelta < 0}>{signed(incDelta * 100, '%')} vs. {prev.name}</p>
      {/if}
    </div>
    <div class="kpi">
      <p class="k-lbl"><span class="long">Cuentas por cobrar</span><span class="short">Por cobrar</span></p>
      <p class="k-val num">{money0.format(receivable * count)}</p>
      <p class="k-d neutral num">{docs} facturas<span class="long">&nbsp;abiertas</span></p>
    </div>
    <div class="kpi">
      <p class="k-lbl"><span class="long">Margen de {m.name}</span><span class="short">Margen · {m.m}</span></p>
      <p class="k-val num">{pct.format(mar.current * count)}</p>
      {#if marDelta !== null}
        <p class="k-d num" class:neg={marDelta < 0}>{signed(marDelta, ' pp')} vs. {prev.name}</p>
      {/if}
    </div>
  </div>

  <div class="grid">
    <section class="chart-card" aria-label="Ingresos y gastos por mes">
      <div class="c-top">
        <span class="lbl">Ingresos vs. gastos</span>
        <span class="legend"><i class="li"></i>Ingresos <i class="le"></i>Gastos</span>
      </div>
      <div class="plot">
        <div class="gridlines" aria-hidden="true">
          <span data-v="$100 k"></span><span data-v="$50 k"></span><span data-v="$0"></span>
        </div>
        <div class="bars">
          {#each months as mo, i}
            {@const g = span(grow, i * 0.08, 0.6 + i * 0.08)}
            <button
              class="month"
              class:sel={sel === i}
              class:dim={focusM !== i}
              aria-label={`${mo.name}: ingresos ${money0.format(mo.inc)}, gastos ${money0.format(mo.exp)}`}
              aria-pressed={sel === i}
              onclick={() => (sel = i)}
              onpointerenter={(e) => e.pointerType === 'mouse' && (hover = i)}
              onpointerleave={() => (hover = null)}
            >
              <span class="pair">
                <span class="bar inc" style={`height:${(mo.inc / MAX) * 100 * ease(g)}%`}></span>
                <span class="bar exp" style={`height:${(mo.exp / MAX) * 100 * ease(g)}%`}></span>
              </span>
              <span class="m">{mo.m}</span>
              {#if hover === i}
                <span class="tip" class:left={i >= months.length - 2}>
                  <b>{mo.name}</b>
                  <span><i class="li"></i>Ingresos <em class="num">{k(mo.inc)}</em></span>
                  <span><i class="le"></i>Gastos <em class="num">{k(mo.exp)}</em></span>
                  <span class="t-res">Resultado <em class="num">{k(mo.inc - mo.exp)}</em></span>
                </span>
              {/if}
            </button>
          {/each}
        </div>
      </div>
    </section>

    <section class="aging" aria-label="Cuentas por cobrar por antigüedad">
      <div class="c-top">
        <span class="lbl">Por cobrar · antigüedad</span>
      </div>
      <ul>
        {#each aging as a}
          <li data-tone={a.tone}>
            <div class="a-row">
              <span>{a.label}<small class="a-meta num" title={`${a.docs} facturas`}>{pct.format(a.amount / receivable)}</small></span>
              <b class="num">{money0.format(a.amount)}</b>
            </div>
            <div class="track"><span style={`width:${(a.amount / receivable) * 100 * fill}%`}></span></div>
          </li>
        {/each}
      </ul>
      <div class="a-total">
        <span>Total por cobrar</span>
        <b class="num">{money0.format(receivable)}</b>
      </div>
    </section>
  </div>
</div>

<style>
  .fin {
    height: 100%;
    display: flex;
    flex-direction: column;
    padding: 16px 18px 12px;
    gap: 12px;
  }
  h4 {
    margin: 0;
    font-size: 17px;
    font-weight: 500;
    letter-spacing: -0.01em;
  }
  .sub {
    margin: 2px 0 0;
    font-size: 12px;
    color: var(--mut);
  }
  .num {
    font-variant-numeric: tabular-nums;
  }
  .kpis {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px;
  }
  .kpi {
    padding: 11px 13px;
    border-radius: 10px;
    background: #181b20;
    min-width: 0;
  }
  .kpi p {
    margin: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .k-lbl {
    font-size: 11.5px;
    color: var(--mut);
  }
  .k-val {
    margin: 3px 0 2px !important;
    font-size: 22px;
    font-weight: 500;
    letter-spacing: -0.02em;
  }
  .k-d {
    font-size: 11px;
    color: #7ee2a8;
  }
  .k-d.neg {
    color: var(--warm);
  }
  .k-d.neutral {
    color: var(--mut);
  }

  .grid {
    flex: 1;
    min-height: 0;
    display: grid;
    grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr);
    gap: 10px;
  }
  .chart-card,
  .aging {
    display: flex;
    flex-direction: column;
    min-height: 0;
    padding: 12px 14px;
    border-radius: 10px;
    background: #14171b;
  }
  .c-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    margin-bottom: 8px;
  }
  .lbl {
    font-size: 12px;
    color: var(--ink-2);
  }
  .legend {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 11px;
    color: var(--mut);
  }
  i {
    display: inline-block;
    width: 8px;
    height: 8px;
    border-radius: 2px;
  }
  .legend i.le {
    margin-left: 6px;
  }
  .li {
    background: var(--ice);
  }
  .le {
    background: #4a5563;
  }
  .plot {
    position: relative;
    flex: 1;
    min-height: 0;
    margin-left: 34px;
  }
  .gridlines {
    position: absolute;
    inset: 0 0 20px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .gridlines span {
    position: relative;
    border-top: 1px dashed var(--line);
  }
  .gridlines span::before {
    content: attr(data-v);
    position: absolute;
    right: calc(100% + 6px);
    top: -7px;
    font-family: var(--mono);
    font-size: 9.5px;
    color: #6d7075;
    white-space: nowrap;
  }
  .bars {
    position: absolute;
    inset: 0;
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
  }
  .month {
    position: relative;
    display: grid;
    grid-template-rows: minmax(0, 1fr) 20px;
    padding: 0 12%;
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  .month:hover {
    background: rgb(255 255 255 / 0.02);
  }
  .pair {
    display: flex;
    align-items: flex-end;
    justify-content: center;
    gap: 3px;
    height: 100%;
  }
  .bar {
    flex: 1;
    max-width: 16px;
    border-radius: 3px 3px 1px 1px;
    transition:
      opacity 0.25s,
      height 0.25s linear;
  }
  .bar.inc {
    background: linear-gradient(var(--ice), #5fa9e0);
  }
  .bar.exp {
    background: #4a5563;
  }
  .month.dim .bar {
    opacity: 0.45;
  }
  .m {
    align-self: end;
    font-family: var(--mono);
    font-size: 10.5px;
    color: #6d7075;
  }
  .month.sel .m {
    color: var(--ink);
  }
  .tip {
    position: absolute;
    top: 0;
    left: 50%;
    translate: -50% 0;
    display: grid;
    gap: 3px;
    min-width: 138px;
    padding: 9px 11px;
    border-radius: 8px;
    background: #23272e;
    box-shadow: 0 16px 30px -10px rgb(0 0 0 / 0.8);
    font-size: 11px;
    color: var(--ink-2);
    text-align: left;
    pointer-events: none;
    z-index: 2;
    animation: pop 0.2s var(--ease-out);
  }
  .tip.left {
    left: auto;
    right: 0;
    translate: 0 0;
  }
  @keyframes pop {
    from {
      opacity: 0;
      transform: translateY(4px);
    }
  }
  .tip b {
    font-weight: 500;
    color: var(--ink);
    text-transform: capitalize;
  }
  .tip span {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .tip em {
    margin-left: auto;
    font-style: normal;
    color: var(--ink);
  }
  .t-res {
    padding-top: 4px;
    margin-top: 2px;
    border-top: 1px solid var(--line-2);
  }

  .aging ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 12px;
    align-content: start;
  }
  .a-row {
    display: flex;
    justify-content: space-between;
    font-size: 12px;
  }
  .a-row b {
    font-weight: 500;
  }
  .track {
    height: 6px;
    margin: 7px 0 0;
    border-radius: 99px;
    background: #1e2228;
    overflow: hidden;
  }
  .track span {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: #7ee2a8;
    transition: width 0.25s linear;
  }
  [data-tone='mid'] .track span {
    background: #e9c46a;
  }
  [data-tone='late'] .track span {
    background: var(--warm);
  }
  .a-total {
    display: flex;
    justify-content: space-between;
    margin-top: auto;
    padding-top: 10px;
    border-top: 1px solid var(--line);
    font-size: 12px;
    color: var(--mut);
  }
  .a-total b {
    color: var(--ink);
    font-weight: 500;
  }
  .short {
    display: none;
  }
  .a-meta {
    margin-left: 8px;
    font-size: 10.5px;
    color: #6d7075;
  }
  button:focus-visible {
    outline: 2px solid var(--ice-2);
    outline-offset: 2px;
  }

  @container erp (max-width: 760px) {
    .k-val {
      font-size: 19px;
    }
    .kpi {
      padding: 10px 11px;
    }
    .aging ul {
      gap: 9px;
    }
  }
  @container erp (max-width: 560px) {
    .fin {
      padding: 12px;
      gap: 10px;
    }
    .sub {
      display: none;
    }
    .kpis {
      gap: 6px;
    }
    .kpi {
      padding: 8px 9px;
    }
    .k-lbl {
      font-size: 10.5px;
    }
    .k-val {
      font-size: 15px;
    }
    .k-d {
      font-size: 10px;
    }
    .grid {
      grid-template-columns: 1fr;
      grid-template-rows: minmax(0, 1fr) auto;
    }
    .aging ul {
      gap: 7px;
    }
    .a-meta,
    .a-total,
    .long {
      display: none;
    }
    .short {
      display: inline;
    }
  }
</style>
