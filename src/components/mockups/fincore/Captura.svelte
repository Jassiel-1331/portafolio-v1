<script lang="ts">
  /** Captura de datos: la balanza 2025 se llena y la franja de cuadre converge hasta "CUADRA". */
  import { balanza, cuadre } from './data';
  import { span, ease, acc } from './util';

  let { local = 0 }: { local?: number } = $props();

  const years = [
    { y: '2023', t: 'Balance de apertura' },
    { y: '2024', t: 'Balanza de comprobación' },
    { y: '2025', t: 'Balanza de comprobación' },
    { y: 'Datos', t: 'Complementarios' },
  ];

  // Cada fila se escribe en su turno: el monto crece como si se tecleara.
  const fill = $derived(balanza.map((_, i) => ease(span(local, 0.08 + i * 0.07, 0.18 + i * 0.07))));
  const a = $derived(Math.round(cuadre.activo * ease(span(local, 0.12, 0.62))));
  const pc = $derived(Math.round(cuadre.pasivoCapital * ease(span(local, 0.2, 0.74))));
  const diff = $derived(Math.abs(a - pc));
  const ok = $derived(local > 0.76);
  const ret = $derived(cuadre.retIni + (cuadre.retFin - cuadre.retIni) * ease(span(local, 0.6, 0.8)));
</script>

<div class="scr">
  <header class="head">
    <h2>Captura de datos del caso</h2>
    <div class="acts" aria-hidden="true">
      <span>Cuentas</span><span>Balanza en Excel</span><span>Importar balanza</span>
    </div>
  </header>

  <div class="years">
    {#each years as y, i}
      <span class="yr" class:on={i === 2}><b>{y.y}</b> {y.t}</span>
    {/each}
  </div>

  <p class="status">
    Balanza de comprobación previa al cierre de 2025 (50 cuentas) · <span class="tag">CONTABILIZADO</span>
  </p>

  <section class="strip" class:ok aria-label="Cuadre de la balanza">
    <div><small>Activo</small><b>{acc(a)}</b></div>
    <div><small>Pasivo + Capital + UN</small><b>{acc(pc)}</b></div>
    <div><small>Diferencia</small><b class:red={diff > 0}>{diff > 0 ? acc(diff) : '—'}</b></div>
    <div class="wide"><small>Utilidad neta del año</small><b>{acc(Math.round(cuadre.utilidad * ease(span(local, 0.5, 0.7))))}</b></div>
    <div class="wide"><small>Utilidades retenidas (inicio → cierre)</small><b>{acc(cuadre.retIni)} → {acc(Math.round(ret))}</b></div>
    <span class="badge" aria-hidden={!ok}>✓ CUADRA</span>
  </section>

  <section class="tbl" aria-label="Balanza de comprobación 2025">
    <h3>Balanza de comprobación 2025</h3>
    <div class="scroll">
      <table>
        <thead>
          <tr><th>Código</th><th>Cuenta</th><th class="r">Debe</th><th class="r">Haber</th></tr>
        </thead>
        <tbody>
          <tr class="grp"><td colspan="4">ACTIVO <span>· Activo circulante</span></td></tr>
          {#each balanza as r, i}
            <tr class:typing={fill[i] > 0 && fill[i] < 1}>
              <td class="code">{r.code}</td>
              <td>{r.name}</td>
              <td class="r"><span class="in">{r.d && fill[i] > 0 ? acc(Math.round(r.d * fill[i])) : ''}</span></td>
              <td class="r"><span class="in">{r.h && fill[i] > 0 ? acc(Math.round(r.h * fill[i])) : ''}</span></td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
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
  .acts {
    display: flex;
    gap: 5px;
  }
  .acts span {
    padding: 4px 8px;
    border-radius: 6px;
    background: #e3ebf8;
    color: #1b3f8a;
    font-size: 9.5px;
    font-weight: 600;
    white-space: nowrap;
  }
  .years {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 6px;
  }
  .yr {
    padding: 6px 9px;
    border-radius: 8px;
    background: white;
    box-shadow: 0 0 0 1px #e4eaf3;
    font-size: 9px;
    color: var(--f-ink-2);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .yr b {
    margin-right: 3px;
    font-family: var(--serif);
    font-size: 13px;
    font-weight: 500;
    color: var(--f-blue);
  }
  .yr.on {
    background: #eef4fe;
    box-shadow: 0 0 0 1.5px #8fb2ec;
  }
  .status {
    margin: 0;
    font-size: 9.5px;
    color: var(--f-ink-2);
  }
  .tag {
    padding: 1px 5px;
    border-radius: 4px;
    background: #e3f3e5;
    color: #2e7d32;
    font-weight: 700;
    letter-spacing: 0.04em;
  }
  .strip {
    position: relative;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 0.8fr)) repeat(2, minmax(0, 1fr));
    border-radius: 9px;
    background: white;
    box-shadow:
      inset 3px 0 0 #c9d5e8,
      0 0 0 1px #e4eaf3;
    transition: box-shadow 0.5s;
  }
  .strip.ok {
    box-shadow:
      inset 3px 0 0 #2e7d32,
      0 0 0 1px #e4eaf3;
  }
  .strip div {
    display: grid;
    gap: 2px;
    padding: 7px 10px 22px;
    border-left: 1px solid #edf1f7;
    min-width: 0;
  }
  .strip div:first-child {
    border-left: 0;
    padding-left: 12px;
  }
  small {
    font-size: 9px;
    color: var(--f-ink-2);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .strip b {
    font-size: 12.5px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .red {
    color: #c0392b;
  }
  .badge {
    position: absolute;
    left: 12px;
    bottom: 5px;
    padding: 1px 7px;
    border-radius: 4px;
    background: #e3f3e5;
    color: #2e7d32;
    font-size: 9px;
    font-weight: 700;
    letter-spacing: 0.06em;
    opacity: 0;
    transform: scale(0.6);
    transform-origin: 0 50%;
    transition:
      opacity 0.35s,
      transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  .ok .badge {
    opacity: 1;
    transform: none;
  }
  .tbl {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    border-radius: 9px;
    background: white;
    box-shadow: 0 0 0 1px #e4eaf3;
    overflow: hidden;
  }
  h3 {
    margin: 0;
    padding: 7px 12px;
    font-size: 11px;
    font-weight: 600;
  }
  .scroll {
    flex: 1;
    min-height: 0;
    overflow: auto;
  }
  table {
    width: 100%;
    min-width: 440px;
    border-collapse: collapse;
    font-size: 9.5px;
  }
  th {
    position: sticky;
    top: 0;
    padding: 5px 12px;
    background: #eef3fb;
    color: #1b3f8a;
    font-size: 8.5px;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-align: left;
    text-transform: uppercase;
  }
  td {
    padding: 3px 12px;
    border-top: 1px solid #f0f3f8;
    color: var(--f-ink);
  }
  .r {
    text-align: right;
  }
  .code {
    font-family: var(--mono);
    color: var(--f-ink-2);
  }
  .grp td {
    padding: 5px 12px;
    color: var(--f-blue);
    font-weight: 700;
    font-size: 9px;
  }
  .grp span {
    color: var(--f-ink-2);
    font-weight: 600;
  }
  .in {
    display: inline-block;
    min-width: 86px;
    padding: 2px 6px;
    border-radius: 4px;
    box-shadow: 0 0 0 1px #dfe6f1;
    font-variant-numeric: tabular-nums;
    min-height: 1.4em;
    transition: box-shadow 0.25s;
  }
  .typing .in {
    box-shadow: 0 0 0 1.5px var(--f-blue);
  }
  @container fincore (max-width: 820px) {
    .acts {
      display: none;
    }
    .strip {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
    .strip .wide {
      display: none;
    }
  }
  @container fincore (max-width: 700px) {
    .scr {
      padding: 12px;
    }
    .years {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .in {
      min-width: 70px;
    }
  }
</style>
