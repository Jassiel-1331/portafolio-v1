<script lang="ts">
  /** Balance general: el activo y la suma de pasivo y patrimonio crecen hasta cuadrar. */
  import { balance, totalActivo, totalPasivo, totalPatrimonio, empresa } from './data';
  import { span, ease, money } from './util';

  let { local }: { local: number } = $props();

  const a = $derived(ease(span(local, 0.05, 0.5)));
  const b = $derived(ease(span(local, 0.2, 0.7)));
  const ok = $derived(local > 0.74);
  const pasivoPat = [...balance.pasivo.map((x) => ({ ...x, t: 'p' })), ...balance.patrimonio.map((x) => ({ ...x, t: 'k' }))];
</script>

<div class="scr">
  <header class="hd">
    <div>
      <p class="eye">Estados financieros</p>
      <h4>Balance general</h4>
    </div>
    <span class="meta">{empresa} · al 31 dic 2026</span>
  </header>

  <div class="cols">
    <section class="col">
      <h5>Activo <b class="num">{money(totalActivo * a)}</b></h5>
      {#each balance.activo as x, i}
        <p class="ln" style={`opacity:${0.3 + 0.7 * ease(span(local, 0.05 + i * 0.07, 0.2 + i * 0.07))}`}>
          <span>{x.k}<small>{x.g === 'c' ? 'Corriente' : 'No corriente'}</small></span>
          <span class="num">{money(x.v * a)}</span>
        </p>
      {/each}
    </section>
    <section class="col">
      <h5>Pasivo + Patrimonio <b class="num">{money((totalPasivo + totalPatrimonio) * b)}</b></h5>
      {#each pasivoPat as x, i}
        <p class="ln" class:hl={x.k === 'Utilidad del período'} style={`opacity:${0.3 + 0.7 * ease(span(local, 0.2 + i * 0.06, 0.35 + i * 0.06))}`}>
          <span>{x.k}<small>{x.t === 'p' ? 'Pasivo' : 'Patrimonio'}</small></span>
          <span class="num">{money(x.v * b)}</span>
        </p>
      {/each}
    </section>
  </div>

  <div class="eq">
    <div class="bar">
      <span class="lab">Activo</span>
      <span class="track"><i class="seg act" style={`width:${a * 100}%`}></i></span>
    </div>
    <div class="bar">
      <span class="lab">Pasivo + Pat.</span>
      <span class="track">
        <i class="seg pas" style={`width:${(totalPasivo / totalActivo) * 100 * b}%`}></i>
        <i class="seg pat" style={`width:${(totalPatrimonio / totalActivo) * 100 * b}%`}></i>
      </span>
    </div>
    <p class="formula" class:ok>
      <span>Activo = Pasivo + Patrimonio</span>
      <span class="num">{money(totalActivo)} = {money(totalPasivo)} + {money(totalPatrimonio)}</span>
      {#if ok}<span class="chk">✓ Cuadra</span>{/if}
    </p>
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
    white-space: nowrap;
  }
  .cols {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    min-height: 0;
  }
  .col {
    padding: 10px 12px;
    border-radius: 10px;
    background: white;
    box-shadow: 0 1px 2px rgb(15 27 51 / 0.06);
  }
  h5 {
    display: flex;
    justify-content: space-between;
    margin: 0 0 4px;
    font-size: 11.5px;
    font-weight: 700;
    color: var(--f-ink);
  }
  .ln {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 8px;
    margin: 0;
    padding: 4px 0;
    border-top: 1px solid var(--f-line);
    font-size: 10.5px;
    color: var(--f-ink);
  }
  .ln small {
    margin-left: 6px;
    font-size: 9px;
    color: var(--f-mut);
  }
  .ln.hl {
    color: var(--f-blue);
    font-weight: 600;
  }
  .num {
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .eq {
    display: grid;
    gap: 6px;
    margin-top: auto;
    padding: 10px 12px;
    border-radius: 10px;
    background: white;
    box-shadow: 0 1px 2px rgb(15 27 51 / 0.06);
  }
  .bar {
    display: grid;
    grid-template-columns: 82px 1fr;
    align-items: center;
    gap: 8px;
    font-size: 10px;
    color: var(--f-ink-2);
  }
  .track {
    display: flex;
    height: 10px;
    border-radius: 5px;
    background: #e8eef7;
    overflow: hidden;
  }
  .seg {
    display: block;
    height: 100%;
  }
  .act {
    background: var(--f-blue);
  }
  .pas {
    background: #7aa2e8;
  }
  .pat {
    background: #0e9f9a;
  }
  .formula {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 10px;
    margin: 2px 0 0;
    font-size: 10.5px;
    color: var(--f-ink-2);
  }
  .formula > span:first-child {
    font-family: var(--serif);
    font-size: 13px;
    color: var(--f-ink);
  }
  .chk {
    margin-left: auto;
    padding: 2px 9px;
    border-radius: 99px;
    background: #dcfce7;
    color: var(--f-green);
    font-weight: 600;
    animation: pop 0.45s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  @keyframes pop {
    from {
      transform: scale(0.4);
      opacity: 0;
    }
  }
  @container fincore (max-width: 700px) {
    .cols {
      grid-template-columns: 1fr;
      gap: 8px;
      flex: 1 1 0;
      overflow-y: auto;
      overscroll-behavior: contain;
    }
    .ln small,
    .meta {
      display: none;
    }
    .scr {
      padding: 12px;
      gap: 8px;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .chk {
      animation: none;
    }
  }
</style>
