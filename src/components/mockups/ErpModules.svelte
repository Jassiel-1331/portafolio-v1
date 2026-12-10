<script lang="ts">
  import BrowserFrame from './BrowserFrame.svelte';
  import { panelProgress, span } from '../../lib/progress.svelte';

  // Recreación con datos ficticios. No muestra pantallas ni código de la empresa.
  const tabs = ['Operaciones', 'CRM', 'Finanzas'] as const;
  type Tab = (typeof tabs)[number];

  const progress = panelProgress('erp');
  const p = $derived(progress.value);
  let manual = $state<Tab | null>(null);
  const auto = $derived<Tab>(p < 0.36 ? 'Operaciones' : p < 0.68 ? 'CRM' : 'Finanzas');
  const tab = $derived(manual ?? auto);

  const orders = [
    { id: 'PED-1042', client: 'Ferretería Los Andes', total: 1840.5, st: 'Despachado' },
    { id: 'PED-1043', client: 'Minisúper El Sol', total: 612.0, st: 'En ruta' },
    { id: 'PED-1044', client: 'Farmacia Central', total: 2310.75, st: 'Preparando' },
    { id: 'PED-1045', client: 'Café La Esquina', total: 298.4, st: 'Nuevo' },
  ];
  const pipeline = [
    { stage: 'Prospecto', items: ['Hotel Las Palmas', 'Clínica Norte'] },
    { stage: 'Propuesta', items: ['Colegio Bilingüe'] },
    { stage: 'Negociación', items: ['Cadena Superfresco'] },
    { stage: 'Ganado', items: ['Ferretería Los Andes'] },
  ];
  const months = [
    { m: 'Jul', inc: 62, exp: 48 },
    { m: 'Ago', inc: 70, exp: 51 },
    { m: 'Sep', inc: 66, exp: 55 },
    { m: 'Oct', inc: 78, exp: 54 },
    { m: 'Nov', inc: 84, exp: 58 },
  ];
  const money = new Intl.NumberFormat('es-PA', { style: 'currency', currency: 'USD' });
  const grow = $derived(span(p, 0.68, 0.92));
</script>

<div class="duo">
  <BrowserFrame url="erp.empresa-demo.com">
    <div class="erp">
      <div class="tabs" role="tablist" aria-label="Módulos del ERP">
        {#each tabs as t}
          <button role="tab" aria-selected={tab === t} onclick={() => (manual = t)}>{t}</button>
        {/each}
      </div>

      {#key tab}
        <div class="pane">
          {#if tab === 'Operaciones'}
            <table>
              <thead><tr><th>Pedido</th><th>Cliente</th><th class="r">Total</th><th>Estado</th></tr></thead>
              <tbody>
                {#each orders as o, i}
                  <tr style={`--i:${i}`}>
                    <td class="mono">{o.id}</td>
                    <td>{o.client}</td>
                    <td class="r num">{money.format(o.total)}</td>
                    <td><span class="pill" data-st={o.st}>{o.st}</span></td>
                  </tr>
                {/each}
              </tbody>
            </table>
          {:else if tab === 'CRM'}
            <div class="board">
              {#each pipeline as col, i}
                <div class="col" style={`--i:${i}`}>
                  <span class="hud">{col.stage}</span>
                  {#each col.items as it}
                    <div class="deal">{it}</div>
                  {/each}
                </div>
              {/each}
            </div>
          {:else}
            <div class="fin">
              <div class="chart" aria-label="Ingresos y gastos por mes, en miles">
                {#each months as mo}
                  <div class="month">
                    <div class="bars">
                      <span class="inc" style={`height:${mo.inc * (0.25 + 0.75 * grow)}%`}></span>
                      <span class="exp" style={`height:${mo.exp * (0.25 + 0.75 * grow)}%`}></span>
                    </div>
                    <span class="hud">{mo.m}</span>
                  </div>
                {/each}
              </div>
              <div class="legend hud"><span class="li">Ingresos</span><span class="le">Gastos</span><span>miles de USD</span></div>
            </div>
          {/if}
        </div>
      {/key}
      <p class="hud note">Recreación con datos ficticios</p>
    </div>
  </BrowserFrame>

  <div class="phone" aria-label="App móvil de ejemplo">
    <div class="notch"></div>
    <p class="hud">Pedido en ruta</p>
    <p class="big">Minisúper El Sol</p>
    <ul>
      <li><span>Arroz 5 lb × 12</span><b>{money.format(84)}</b></li>
      <li><span>Aceite 1 L × 10</span><b>{money.format(42.5)}</b></li>
      <li><span>Café 400 g × 6</span><b>{money.format(39)}</b></li>
    </ul>
    <div class="total"><span>Total</span><b>{money.format(165.5)}</b></div>
    <span class="send" class:sent={p > 0.5}>{p > 0.5 ? 'Sincronizado ✓' : 'Enviar pedido'}</span>
  </div>
</div>

<style>
  .duo {
    position: relative;
    padding-right: 150px;
  }
  .erp {
    padding: 14px 18px 12px;
    height: clamp(320px, 42vh, 390px);
    display: flex;
    flex-direction: column;
  }
  .tabs {
    display: flex;
    gap: 4px;
    margin-bottom: 14px;
  }
  .tabs button {
    min-height: 34px;
    padding: 0 14px;
    border: 0;
    border-radius: 999px;
    background: transparent;
    color: var(--mut);
    font-size: 13px;
    transition: background 0.25s, color 0.25s;
  }
  .tabs button:hover {
    color: var(--ink);
  }
  .tabs button[aria-selected='true'] {
    background: #1a2230;
    color: var(--ink);
  }
  .pane {
    flex: 1;
    animation: in 0.5s var(--ease-out);
  }
  @keyframes in {
    from {
      opacity: 0;
      transform: translateY(10px);
    }
  }
  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
  }
  th {
    text-align: left;
    font-weight: 400;
    font-family: var(--mono);
    font-size: 11px;
    color: var(--mut);
    padding: 0 8px 8px;
  }
  td {
    padding: 11px 8px;
    border-top: 1px solid var(--line);
  }
  tbody tr {
    animation: in 0.5s var(--ease-out) backwards;
    animation-delay: calc(var(--i) * 60ms);
  }
  .r {
    text-align: right;
  }
  .num {
    font-variant-numeric: tabular-nums;
  }
  .mono {
    font-family: var(--mono);
    font-size: 12px;
    color: var(--ink-2);
  }
  .pill {
    font-size: 11px;
    padding: 3px 8px;
    border-radius: 999px;
    background: #1b1f24;
    color: var(--ink-2);
    white-space: nowrap;
  }
  .pill[data-st='En ruta'] {
    background: rgb(143 211 255 / 0.12);
    color: var(--ice);
  }
  .pill[data-st='Nuevo'] {
    background: rgb(255 122 69 / 0.12);
    color: var(--warm);
  }

  .board {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 10px;
  }
  .col {
    display: grid;
    align-content: start;
    gap: 8px;
    animation: in 0.5s var(--ease-out) backwards;
    animation-delay: calc(var(--i) * 70ms);
  }
  .deal {
    padding: 10px;
    border-radius: 6px;
    background: #181b20;
    font-size: 12px;
    transition: transform 0.3s var(--ease-out), background 0.3s;
  }
  .deal:hover {
    transform: translateY(-3px);
    background: #1e232a;
  }

  .fin {
    height: 100%;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .chart {
    flex: 1;
    min-height: 160px;
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 14px;
    align-items: end;
  }
  .month {
    height: 100%;
    display: grid;
    grid-template-rows: 1fr auto;
    justify-items: center;
    gap: 6px;
  }
  .month .bars {
    width: 100%;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    gap: 4px;
  }
  .month .bars span {
    width: 34%;
    border-radius: 3px 3px 0 0;
    transition: height 0.2s linear;
  }
  .inc {
    background: var(--ice);
  }
  .exp {
    background: #3a4452;
  }
  .legend {
    display: flex;
    gap: 16px;
  }
  .legend span::before {
    content: '';
    display: inline-block;
    width: 8px;
    height: 8px;
    margin-right: 6px;
    border-radius: 2px;
  }
  .legend .li::before {
    background: var(--ice);
  }
  .legend .le::before {
    background: #3a4452;
  }
  .legend span:last-child {
    margin-left: auto;
  }
  .legend span:last-child::before {
    display: none;
  }
  .note {
    margin: 10px 0 0;
  }

  .phone {
    position: absolute;
    right: 0;
    bottom: -36px;
    width: 172px;
    padding: 26px 14px 16px;
    border-radius: 26px;
    background: #101215;
    border: 1px solid rgb(236 235 230 / 0.14);
    box-shadow: 0 40px 80px -20px rgb(0 0 0 / 0.9);
    font-size: 12px;
    transition: transform 0.6s var(--ease-out);
  }
  .phone:hover {
    transform: translateY(-8px) rotate(-1.5deg);
  }
  .notch {
    position: absolute;
    top: 9px;
    left: 50%;
    translate: -50% 0;
    width: 46px;
    height: 6px;
    border-radius: 999px;
    background: #22262c;
  }
  .phone .hud {
    margin: 0;
    font-size: 10px;
  }
  .big {
    margin: 2px 0 10px;
    font-size: 14px;
    font-weight: 500;
  }
  .phone ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 6px;
    color: var(--ink-2);
  }
  .phone li,
  .total {
    display: flex;
    justify-content: space-between;
    gap: 6px;
  }
  .phone li b,
  .total b {
    font-weight: 500;
    font-variant-numeric: tabular-nums;
  }
  .total {
    margin: 10px 0 12px;
    padding-top: 8px;
    border-top: 1px solid var(--line);
  }
  .send {
    display: grid;
    place-items: center;
    height: 34px;
    border-radius: 999px;
    background: var(--ink);
    color: var(--bg);
    font-weight: 600;
    transition: background 0.4s, color 0.4s;
  }
  .send.sent {
    background: rgb(143 211 255 / 0.15);
    color: var(--ice);
  }

  @media (max-width: 640px) {
    .duo {
      padding-right: 0;
    }
    .phone {
      display: none;
    }
    .erp {
      height: auto;
    }
    .board {
      grid-template-columns: repeat(2, 1fr);
    }
    th:nth-child(2),
    td:nth-child(2) {
      display: none;
    }
  }
</style>
