<script lang="ts">
  /**
   * Pantalla de acceso de FinCore, como la pública: a la izquierda el formulario y a la derecha
   * un asiento que se llena hasta cuadrar el debe con el haber.
   */
  import Mark from './Mark.svelte';
  import { asiento } from './data';
  import { span, ease, money } from './util';

  let { local, onenter }: { local: number; onenter: () => void } = $props();

  const user = 'ademo';
  const typed = $derived(user.slice(0, Math.round(span(local, 0.05, 0.25) * user.length)));
  const dots = $derived(Math.round(span(local, 0.28, 0.42) * 10));
  const pressed = $derived(local > 0.9);

  // Cada línea entra en su tramo y su importe crece hasta el valor final.
  const shown = $derived(asiento.lineas.map((_, i) => ease(span(local, 0.1 + i * 0.12, 0.22 + i * 0.12))));
  const debe = $derived(asiento.lineas.reduce((a, l, i) => a + l.debe * shown[i], 0));
  const haber = $derived(asiento.lineas.reduce((a, l, i) => a + l.haber * shown[i], 0));
  const done = $derived(shown.every((s) => s >= 1));
  const diff = $derived(Math.abs(debe - haber));

  const features = [
    'Estados financieros y flujo de efectivo',
    'Razones financieras y análisis horizontal y vertical',
    'Indicadores complementarios del caso',
    'Canje de asientos y procesos de cierre',
  ];
</script>

<div class="acc">
  <div class="left">
    <p class="brand"><Mark size={20} /><b>FinCore</b><button class="mini" onclick={onenter}>Ingresar →</button></p>
    <div class="form">
      <h4>Entra a tus libros.</h4>
      <p class="sub">Usa tu usuario corporativo para abrir el módulo de contabilidad y análisis.</p>
      <span class="lbl">Usuario</span>
      <span class="field" class:focus={local < 0.27}>{typed}{#if local < 0.27}<i class="caret"></i>{/if}</span>
      <span class="lbl">Contraseña <em>Mostrar</em></span>
      <span class="field" class:focus={local >= 0.27 && local < 0.45}>{'•'.repeat(dots)}</span>
      <button class="go" class:pressed onclick={onenter}>
        <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2.2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.2" /></svg>
        Ingresar
      </button>
      <p class="info">Varios intentos fallidos bloquean el usuario por un tiempo.</p>
    </div>
  </div>

  <div class="right">
    <p class="eye">Partida doble</p>
    <h4>En cada asiento, el debe es igual al haber.</h4>
    <div class="tbl">
      <div class="tr th"><span>Cuenta</span><span>Debe</span><span>Haber</span></div>
      {#each asiento.lineas as l, i}
        <div class="tr" style={`opacity:${0.25 + 0.75 * shown[i]}`}>
          <span class="acct">
            {#if shown[i] > 0}{l.cuenta}{:else}<i class="sk" style="width:{60 + (i % 3) * 18}%"></i>{/if}
          </span>
          <span class="num">{l.debe ? money(l.debe * shown[i]) : '—'}</span>
          <span class="num">{l.haber ? money(l.haber * shown[i]) : '—'}</span>
        </div>
      {/each}
      <div class="tr tot">
        <span>Totales</span>
        <span class="num">{money(debe)}</span>
        <span class="num">{money(haber)}</span>
      </div>
    </div>
    <p class="state">
      {#if done}
        <span class="chip ok">✓ Cuadrado</span>
      {:else}
        <span class="chip warn">Diferencia {money(diff)}</span>
      {/if}
      <small>Asiento {asiento.n} · {asiento.glosa}</small>
    </p>
    <ul class="feat">
      {#each features as f}
        <li>{f}</li>
      {/each}
    </ul>
  </div>
</div>

<style>
  .acc {
    display: grid;
    grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
    height: 100%;
    background: white;
  }
  .left {
    display: flex;
    flex-direction: column;
    padding: 18px 26px;
    min-width: 0;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 7px;
    margin: 0;
    font-family: var(--serif);
    font-size: 15px;
    color: var(--f-ink);
  }
  .mini {
    display: none;
    margin-left: auto;
    padding: 5px 10px;
    border: 0;
    border-radius: 7px;
    background: var(--f-blue);
    color: white;
    font: 600 11px var(--sans);
    cursor: pointer;
  }
  .form {
    margin: auto 0;
    display: grid;
    gap: 6px;
  }
  h4 {
    margin: 0;
    font-family: var(--serif);
    font-weight: 500;
    font-size: 22px;
    line-height: 1.15;
    color: var(--f-ink);
  }
  .sub {
    margin: 0 0 8px;
    font-size: 11px;
    color: var(--f-ink-2);
  }
  .lbl {
    display: flex;
    justify-content: space-between;
    margin-top: 4px;
    font-size: 10.5px;
    font-weight: 600;
    color: var(--f-ink);
  }
  .lbl em {
    font-style: normal;
    font-weight: 500;
    color: var(--f-blue);
  }
  .field {
    display: flex;
    align-items: center;
    height: 30px;
    padding: 0 10px;
    border: 1px solid var(--f-line);
    border-radius: 7px;
    font-size: 12px;
    color: var(--f-ink);
    transition:
      border-color 0.2s,
      box-shadow 0.2s;
  }
  .field.focus {
    border-color: var(--f-blue);
    box-shadow: 0 0 0 3px rgb(31 95 208 / 0.15);
  }
  .caret {
    width: 1px;
    height: 14px;
    margin-left: 1px;
    background: var(--f-blue);
    animation: blink 1s steps(1) infinite;
  }
  @keyframes blink {
    50% {
      opacity: 0;
    }
  }
  .go {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    height: 32px;
    margin-top: 10px;
    border: 0;
    border-radius: 7px;
    background: var(--f-blue);
    color: white;
    font: 600 12px var(--sans);
    cursor: pointer;
    transition:
      transform 0.15s,
      background 0.2s;
  }
  .go.pressed {
    transform: scale(0.97);
    background: #174aa6;
  }
  .info {
    margin: 8px 0 0;
    padding: 8px 10px;
    border-radius: 7px;
    background: #eef3fc;
    font-size: 10px;
    color: var(--f-ink-2);
  }
  .right {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 18px 22px;
    background: var(--f-bg);
    min-width: 0;
  }
  .eye {
    margin: 0;
    font-family: var(--mono);
    font-size: 9.5px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--f-blue);
  }
  .right h4 {
    font-size: 18px;
  }
  .tbl {
    margin-top: 4px;
    border-radius: 9px;
    background: white;
    box-shadow: 0 1px 2px rgb(15 27 51 / 0.06);
    overflow: hidden;
  }
  .tr {
    display: grid;
    grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr) minmax(0, 1fr);
    gap: 8px;
    align-items: center;
    height: 26px;
    padding: 0 12px;
    border-top: 1px solid var(--f-line);
    font-size: 10.5px;
    color: var(--f-ink);
    transition: opacity 0.3s;
  }
  .th {
    border-top: 0;
    font-family: var(--mono);
    font-size: 9px;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--f-mut);
  }
  .th span:not(:first-child),
  .num {
    text-align: right;
  }
  .num {
    font-variant-numeric: tabular-nums;
  }
  .acct {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .sk {
    display: block;
    height: 6px;
    border-radius: 3px;
    background: #dbe5f4;
  }
  .tot {
    font-weight: 700;
    background: #f7f9fc;
  }
  .state {
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 0;
    min-height: 22px;
  }
  .state small {
    font-size: 10px;
    color: var(--f-mut);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .chip {
    flex: none;
    padding: 3px 9px;
    border-radius: 99px;
    font-size: 10.5px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
  .chip.ok {
    background: #dcfce7;
    color: var(--f-green);
    animation: pop 0.45s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  .chip.warn {
    background: #fef3c7;
    color: #b45309;
  }
  @keyframes pop {
    from {
      transform: scale(0.4);
      opacity: 0;
    }
  }
  .feat {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px 14px;
    margin: auto 0 0;
    padding: 0;
    list-style: none;
  }
  .feat li {
    position: relative;
    padding-left: 15px;
    font-size: 10px;
    line-height: 1.35;
    color: var(--f-ink-2);
  }
  .feat li::before {
    content: '✓';
    position: absolute;
    left: 0;
    color: var(--f-green);
    font-weight: 700;
  }
  @container fincore (max-width: 700px) {
    .acc {
      grid-template-columns: 1fr;
    }
    .left {
      padding: 12px 16px 0;
    }
    .form {
      display: none;
    }
    .mini {
      display: block;
    }
    .right {
      padding: 12px 16px 16px;
      background: white;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .chip.ok,
    .caret {
      animation: none;
    }
  }
</style>
