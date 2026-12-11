<script lang="ts">
  /**
   * Estado de resultados con análisis vertical (cada línea como % de las ventas, suma 100 %)
   * y horizontal (variación contra el año anterior).
   */
  import { resultados, ventas } from './data';
  import { span, ease, money, pct } from './util';

  let { local }: { local: number } = $props();

  let modo = $state<'vertical' | 'horizontal'>('vertical');
  let tocado = $state(false);
  // Sin intervención, la pantalla pasa sola de vertical a horizontal a mitad de camino.
  const vista = $derived(tocado ? modo : local > 0.58 ? 'horizontal' : 'vertical');

  const rows = $derived(
    resultados.map((r, i) => {
      const t = ease(span(local, 0.04 + i * 0.07, 0.3 + i * 0.07));
      const vert = (r.a / ventas) * 100;
      const hor = ((r.a - r.b) / r.b) * 100;
      // Para un egreso, crecer es malo; para ingresos y resultado, es bueno.
      const bueno = r.tipo === 'egreso' ? hor < 0 : hor > 0;
      return { ...r, t, vert, hor, bueno };
    }),
  );
  const suma = $derived(rows.filter((r) => r.tipo !== 'ingreso').reduce((a, r) => a + r.vert * r.t, 0));
  const listo = $derived(local > 0.5);

  function set(m: 'vertical' | 'horizontal') {
    tocado = true;
    modo = m;
  }
</script>

<div class="scr">
  <header class="hd">
    <div>
      <p class="eye">Análisis</p>
      <h4>Estado de resultados</h4>
    </div>
    <div class="seg" role="tablist" aria-label="Tipo de análisis">
      <button role="tab" aria-selected={vista === 'vertical'} onclick={() => set('vertical')}>Vertical</button>
      <button role="tab" aria-selected={vista === 'horizontal'} onclick={() => set('horizontal')}>Horizontal</button>
    </div>
  </header>

  <div class="tbl">
    <div class="tr th">
      <span>Concepto</span>
      <span class="r">2026</span>
      <span class="r hide">2025</span>
      <span>{vista === 'vertical' ? '% de ventas' : 'Variación 2026 vs 2025'}</span>
    </div>
    {#each rows as r}
      <div class="tr" class:res={r.tipo === 'resultado'} class:ing={r.tipo === 'ingreso'} style={`opacity:${0.3 + 0.7 * r.t}`}>
        <span>{r.tipo === 'egreso' ? '(−) ' : r.tipo === 'resultado' ? '(=) ' : ''}{r.k}</span>
        <span class="r num">{money(r.a * r.t)}</span>
        <span class="r num hide">{money(r.b)}</span>
        {#if vista === 'vertical'}
          <span class="vbar">
            <i style={`width:${r.vert * r.t}%`} class:dim={r.tipo === 'ingreso'}></i>
            <b class="num">{pct(r.vert * r.t)}</b>
          </span>
        {:else}
          <span class="var" class:up={r.hor > 0} class:good={r.bueno}>
            <svg width="11" height="11" viewBox="0 0 12 12" aria-hidden="true"><path d="M6 2 10 8H2Z" fill="currentColor" /></svg>
            <b class="num">{r.hor > 0 ? '+' : ''}{pct(r.hor)}</b>
          </span>
        {/if}
      </div>
    {/each}
  </div>

  <p class="foot">
    {#if vista === 'vertical'}
      Costos, gastos, impuesto y utilidad suman <b class="num" class:ok={listo}>{pct(suma)}</b> de las ventas.
    {:else}
      Las ventas crecieron más que los costos: la utilidad neta subió <b class="ok">+70,1 %</b>.
    {/if}
    <span class="tag">Datos de ejemplo</span>
  </p>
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
  .seg {
    display: flex;
    padding: 3px;
    border-radius: 8px;
    background: #e8eef7;
  }
  .seg button {
    padding: 4px 10px;
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: var(--f-ink-2);
    font: 500 11px var(--sans);
    cursor: pointer;
    transition:
      background 0.25s,
      color 0.25s;
  }
  .seg button[aria-selected='true'] {
    background: white;
    color: var(--f-ink);
    box-shadow: 0 1px 2px rgb(15 27 51 / 0.12);
  }
  .tbl {
    border-radius: 10px;
    background: white;
    box-shadow: 0 1px 2px rgb(15 27 51 / 0.06);
    overflow: hidden;
  }
  .tr {
    display: grid;
    grid-template-columns: minmax(0, 1.5fr) minmax(0, 0.9fr) minmax(0, 0.9fr) minmax(0, 1.6fr);
    gap: 10px;
    align-items: center;
    min-height: 32px;
    padding: 0 12px;
    border-top: 1px solid var(--f-line);
    font-size: 11px;
    color: var(--f-ink);
    transition: opacity 0.3s;
  }
  .th {
    min-height: 26px;
    border-top: 0;
    font-family: var(--mono);
    font-size: 9px;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--f-mut);
  }
  .tr.ing {
    font-weight: 600;
  }
  .tr.res {
    background: #f3f7fe;
    font-weight: 700;
    color: var(--f-blue);
  }
  .r {
    text-align: right;
  }
  .num {
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .vbar {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .vbar i {
    display: block;
    height: 8px;
    max-width: 70%;
    border-radius: 4px;
    background: var(--f-blue);
  }
  .vbar i.dim {
    background: #c7d6ef;
  }
  .vbar b {
    font-size: 10.5px;
    font-weight: 600;
  }
  .var {
    display: flex;
    align-items: center;
    gap: 6px;
    color: #dc2626;
    animation: slide 0.4s ease-out;
  }
  .var.good {
    color: var(--f-green);
  }
  .var svg {
    transform: rotate(180deg);
  }
  .var.up svg {
    transform: none;
  }
  @keyframes slide {
    from {
      opacity: 0;
      transform: translateX(-8px);
    }
  }
  .foot {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    margin: auto 0 0;
    font-size: 11px;
    color: var(--f-ink-2);
  }
  .foot b.ok {
    color: var(--f-green);
  }
  .tag {
    margin-left: auto;
    font-family: var(--mono);
    font-size: 9px;
    color: var(--f-mut);
  }
  button:focus-visible {
    outline: 2px solid var(--f-blue);
    outline-offset: 1px;
  }
  @container fincore (max-width: 700px) {
    .tr {
      grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr) minmax(0, 1.1fr);
      gap: 6px;
      padding: 0 8px;
      font-size: 10px;
    }
    .hide {
      display: none;
    }
    .vbar i {
      max-width: 45%;
    }
    .scr {
      padding: 12px;
    }
    .hd {
      flex-direction: column;
      align-items: flex-start;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .var {
      animation: none;
    }
  }
</style>
